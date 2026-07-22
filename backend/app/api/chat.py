import json
import uuid
import logging
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.config import settings
from app.core.limiter import limiter
from app.models.user import User
from app.models.document import Document
from app.models.chat import ChatMessage
from app.schemas.chat import ChatMessageRequest, ChatMessageResponse, ChatHistoryResponse
from app.services.chat_service import get_chat_response
from app.services.vector_store import load_index
from app.agents.chat_agents import router_node, query_rewrite_node, retrieve_node
from app.services.llm_client import stream_llm

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/{document_id}", response_model=ChatMessageResponse, status_code=status.HTTP_200_OK)
@limiter.limit(lambda: settings.LLM_RATE_LIMIT)
async def send_chat_message(
    request: Request,
    document_id: str,
    payload: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Non-streaming Agentic RAG chat endpoint.
    """
    # Fetch document & validate access
    result = await db.execute(
        select(Document).where(Document.id == document_id, Document.user_id == current_user.id)
    )
    document = result.scalars().first()

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied."
        )

    if document.status != "ready":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Document is not ready (current status: '{document.status}'). Please wait for processing to complete."
        )

    # Check vector index
    try:
        load_index(document_id)
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vector store index for this document has not been built yet."
        )

    try:
        assistant_msg = await get_chat_response(
            document_id=document_id,
            user_id=current_user.id,
            user_message=payload.message,
            db=db
        )
        return assistant_msg
    except Exception as e:
        logger.exception(f"Error processing chat message: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate assistant response. Please try again."
        )


@router.post("/{document_id}/stream")
@limiter.limit(lambda: settings.LLM_RATE_LIMIT)
async def send_chat_message_stream(
    request: Request,
    document_id: str,
    payload: ChatMessageRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Streaming Agentic RAG chat endpoint:
    Executes Router -> Query Rewriter -> Hybrid Search + Reranker synchronously,
    then streams token-by-token LLM output via Server-Sent Events (SSE).
    """
    # Fetch document & validate access
    result = await db.execute(
        select(Document).where(Document.id == document_id, Document.user_id == current_user.id)
    )
    document = result.scalars().first()

    if not document:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found or access denied.")

    if document.status != "ready":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Document is not ready: {document.status}")

    # Fetch recent conversation history
    history_query = (
        select(ChatMessage)
        .where(ChatMessage.document_id == document_id, ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.desc())
        .limit(6)
    )
    history_res = await db.execute(history_query)
    recent_messages = list(reversed(history_res.scalars().all()))
    formatted_history = [{"role": msg.role, "content": msg.content} for msg in recent_messages]

    # Initialize chat state & run pipeline nodes
    state = {
        "user_message": payload.message,
        "document_id": document_id,
        "needs_retrieval": True,
        "rewritten_query": None,
        "retrieved_chunks": [],
        "conversation_history": formatted_history,
        "response": None
    }

    # Step 1: Router Node
    router_res = router_node(state)
    state.update(router_res)

    # Step 2: Query Rewrite & Retrieval (if needed)
    if state.get("needs_retrieval"):
        state.update(query_rewrite_node(state))
        state.update(retrieve_node(state))

    # Prepare streaming prompt
    user_msg = payload.message
    needs_retrieval = state.get("needs_retrieval")
    chunks = state.get("retrieved_chunks", [])

    history_str = ""
    if formatted_history:
        history_str = "\nConversation History:\n" + "\n".join([
            f"{m['role'].capitalize()}: {m['content']}" for m in formatted_history
        ]) + "\n"

    if needs_retrieval and chunks:
        context_str = "\n\n".join([f"[Excerpt {i+1}]:\n{c}" for i, c in enumerate(chunks)])
        system_prompt = (
            "You are an AI study assistant. Answer the user's question accurately using ONLY the provided document excerpts. "
            "If the answer cannot be deduced from the excerpts, say so politely."
        )
        user_prompt = f"{history_str}Reference Document Excerpts:\n{context_str}\n\nUser Question: {user_msg}"
    else:
        system_prompt = "You are a helpful AI learning assistant. Respond politely and concisely."
        user_prompt = f"{history_str}\nUser Question: {user_msg}"

    async def event_generator():
        assembled_tokens = []
        try:
            for token in stream_llm(system_prompt, user_prompt):
                assembled_tokens.append(token)
                yield f"data: {json.dumps({'token': token})}\n\n"
            
            yield f"data: {json.dumps({'done': True})}\n\n"
        except Exception as err:
            logger.error(f"Streaming error: {err}")
            yield f"data: {json.dumps({'error': str(err)})}\n\n"

        # Save to database
        full_assistant_response = "".join(assembled_tokens)
        if full_assistant_response:
            user_msg_rec = ChatMessage(
                id=str(uuid.uuid4()),
                user_id=current_user.id,
                document_id=document_id,
                role="user",
                content=payload.message
            )
            assistant_msg_rec = ChatMessage(
                id=str(uuid.uuid4()),
                user_id=current_user.id,
                document_id=document_id,
                role="assistant",
                content=full_assistant_response
            )
            db.add(user_msg_rec)
            db.add(assistant_msg_rec)
            await db.commit()

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@router.get("/{document_id}", response_model=ChatHistoryResponse)
@router.get("/{document_id}/history", response_model=ChatHistoryResponse)
async def get_chat_history(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Fetches past chat history for a document.
    """
    result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.document_id == document_id, ChatMessage.user_id == current_user.id)
        .order_by(ChatMessage.created_at.asc())
    )
    messages = result.scalars().all()
    return ChatHistoryResponse(messages=messages)
