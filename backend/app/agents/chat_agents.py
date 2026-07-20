"""
Chat Agents — Python keyword router (zero LLM for intent), LLM for query rewrite + generate.
"""
import logging
import json
import re
from typing import Dict, Any
from app.agents.chat_state import ChatState
from app.services.llm_router import call_llm_sync, LLMProvider
from app.services.hybrid_search import hybrid_search
from app.services.rerank_service import rerank_chunks

logger = logging.getLogger(__name__)

# Patterns that never need document retrieval
_NO_RETRIEVAL_PATTERNS = re.compile(
    r"^(hi|hello|hey|thanks|thank you|bye|goodbye|ok|okay|who are you|what are you|"
    r"how are you|good morning|good evening|sup|yo|cheers|great|cool|nice|got it|"
    r"understood|perfect|sure|yep|yea|yeah|nah|no problem)\b",
    re.IGNORECASE,
)


def router_node(state: ChatState) -> Dict[str, Any]:
    """
    Intent Router — Pure Python keyword matching. ZERO LLM calls.
    """
    user_msg = state.get("user_message", "").strip()
    logger.info(f"--- [Chat: Router] '{user_msg}' (Python) ---")

    needs_retrieval = True
    if len(user_msg) < 30 and _NO_RETRIEVAL_PATTERNS.match(user_msg):
        needs_retrieval = False

    logger.info(f"Router: needs_retrieval={needs_retrieval} | 0 API calls")
    return {"needs_retrieval": needs_retrieval}


def query_rewrite_node(state: ChatState) -> Dict[str, Any]:
    """Rewrites user message into standalone query (1 LLM call via Groq)."""
    user_msg = state.get("user_message", "")
    history = state.get("conversation_history", [])
    logger.info("--- [Chat: Query Rewrite] ---")

    if not history:
        return {"rewritten_query": user_msg}

    history_str = "\n".join([
        f"{m.get('role','user')}: {m.get('content','')}"
        for m in history[-4:]
    ])

    system_prompt = "Rewrite the follow-up into a standalone search query. Return ONLY JSON: {\"rewritten_query\":\"string\"}"
    user_prompt = f"History:\n{history_str}\n\nFollow-up: \"{user_msg}\""

    rewritten = user_msg
    try:
        raw = call_llm_sync(user_prompt, system_prompt=system_prompt, preferred_provider=LLMProvider.GROQ, json_mode=True, task="chat")
        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = re.sub(r"^```(?:json)?\n?", "", cleaned, flags=re.IGNORECASE)
            cleaned = re.sub(r"\n?```$", "", cleaned).strip()
        parsed = json.loads(cleaned)
        rewritten = parsed.get("rewritten_query", user_msg)
    except Exception as e:
        logger.warning(f"Query rewrite failed ({e}), using original.")

    return {"rewritten_query": rewritten}


def retrieve_node(state: ChatState) -> Dict[str, Any]:
    """Hybrid Search + Rerank (no LLM call)."""
    doc_id = state.get("document_id", "")
    query = state.get("rewritten_query") or state.get("user_message", "")
    logger.info(f"--- [Chat: Retrieve] doc='{doc_id}' ---")

    hybrid_candidates = hybrid_search(doc_id, query, top_k=6)
    final_chunks = rerank_chunks(query, hybrid_candidates, top_k=4)

    logger.info(f"Retrieve: {len(hybrid_candidates)} candidates -> {len(final_chunks)} reranked")
    return {"retrieved_chunks": final_chunks}


def generate_node(state: ChatState) -> Dict[str, Any]:
    """Generate response (1 LLM call via Groq, fallback to Gemini)."""
    user_msg = state.get("user_message", "")
    needs_retrieval = state.get("needs_retrieval", True)
    chunks = state.get("retrieved_chunks", [])
    history = state.get("conversation_history", [])

    logger.info(f"--- [Chat: Generate] needs_retrieval={needs_retrieval} ---")

    history_str = ""
    if history:
        history_str = "\n".join([f"{m.get('role','user')}: {m.get('content','')}" for m in history[-6:]]) + "\n"

    if needs_retrieval and chunks:
        context = "\n\n".join([f"[{i+1}]: {c}" for i, c in enumerate(chunks)])
        system_prompt = "AI study assistant. Answer using ONLY the excerpts. If unsure, say so."
        user_prompt = f"{history_str}Excerpts:\n{context}\n\nQuestion: {user_msg}"
    else:
        system_prompt = "Helpful AI learning assistant. Be concise."
        user_prompt = f"{history_str}Question: {user_msg}"

    response_text = call_llm_sync(user_prompt, system_prompt=system_prompt, preferred_provider=LLMProvider.GROQ, json_mode=False, task="chat")

    return {"response": response_text}
