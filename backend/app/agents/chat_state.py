from typing import TypedDict, Optional, List, Dict, Any

class ChatState(TypedDict):
    user_message: str
    document_id: str
    needs_retrieval: bool
    rewritten_query: Optional[str]
    retrieved_chunks: List[str]
    conversation_history: List[Dict[str, Any]]
    response: Optional[str]
