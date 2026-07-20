import logging
from langgraph.graph import StateGraph, START, END
from app.agents.chat_state import ChatState
from app.agents.chat_agents import (
    router_node,
    query_rewrite_node,
    retrieve_node,
    generate_node
)

logger = logging.getLogger(__name__)

def route_after_router(state: ChatState) -> str:
    needs_retrieval = state.get("needs_retrieval", True)
    if needs_retrieval:
        logger.info("--- [Chat Graph Router] Routing to 'query_rewrite' -> 'retrieve' ---")
        return "query_rewrite"
    else:
        logger.info("--- [Chat Graph Router] Routing directly to 'generate' ---")
        return "generate"

workflow = StateGraph(ChatState)

# Add Agent Nodes
workflow.add_node("router", router_node)
workflow.add_node("query_rewrite", query_rewrite_node)
workflow.add_node("retrieve", retrieve_node)
workflow.add_node("generate", generate_node)

# Set Entry
workflow.add_edge(START, "router")

# Conditional Edge from Router
workflow.add_conditional_edges(
    "router",
    route_after_router,
    {
        "query_rewrite": "query_rewrite",
        "generate": "generate"
    }
)

# Sequential Edges for Retrieval Flow
workflow.add_edge("query_rewrite", "retrieve")
workflow.add_edge("retrieve", "generate")

# Exit Edge
workflow.add_edge("generate", END)

chat_graph = workflow.compile()

async def run_chat_graph(
    user_message: str,
    document_id: str,
    conversation_history: list[dict]
) -> str:
    """
    Executes the agentic chat graph pipeline and returns the AI response string.
    """
    logger.info(f"=== Invoking Agentic RAG Chat Graph for doc '{document_id}' ===")
    initial_state: ChatState = {
        "user_message": user_message,
        "document_id": str(document_id),
        "needs_retrieval": True,
        "rewritten_query": None,
        "retrieved_chunks": [],
        "conversation_history": conversation_history or [],
        "response": None
    }

    final_state = await chat_graph.ainvoke(initial_state)
    logger.info("=== Agentic RAG Chat Graph Execution Finished ===")
    return final_state.get("response") or "I apologize, but I was unable to generate a response."
