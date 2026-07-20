import uuid
import logging
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.chat import ChatMessage
from app.agents.chat_graph import run_chat_graph

logger = logging.getLogger(__name__)


async def get_chat_response(
    document_id: str,
    user_id: str,
    user_message: str,
    db: AsyncSession
) -> ChatMessage:
    """
    Agentic RAG-based chat service:
    1. Fetches recent conversation history (last 6 messages).
    2. Runs Agentic RAG chat graph (Intent Router -> Query Rewriter -> Hybrid Search + Rerank -> LLM Generation).
    3. Saves user & assistant messages to DB.
    """
    # 1. Fetch last 6 messages for context
    history_query = (
        select(ChatMessage)
        .where(ChatMessage.document_id == document_id, ChatMessage.user_id == user_id)
        .order_by(ChatMessage.created_at.desc())
        .limit(6)
    )
    result = await db.execute(history_query)
    recent_messages = list(reversed(result.scalars().all()))

    formatted_history = [
        {"role": msg.role, "content": msg.content}
        for msg in recent_messages
    ]

    # 2. Invoke Agentic Chat Graph Workflow
    assistant_content = await run_chat_graph(
        user_message=user_message,
        document_id=document_id,
        conversation_history=formatted_history
    )

    # 3. Save User & Assistant messages to database
    user_msg_record = ChatMessage(
        id=str(uuid.uuid4()),
        user_id=user_id,
        document_id=document_id,
        role="user",
        content=user_message
    )
    assistant_msg_record = ChatMessage(
        id=str(uuid.uuid4()),
        user_id=user_id,
        document_id=document_id,
        role="assistant",
        content=assistant_content
    )

    db.add(user_msg_record)
    db.add(assistant_msg_record)
    await db.commit()
    await db.refresh(assistant_msg_record)

    return assistant_msg_record
