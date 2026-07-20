import logging
from typing import Optional, Callable, Awaitable
from langgraph.graph import StateGraph, START, END
from app.agents.state import CourseGenState
from app.agents.planner_agent import planner_node
from app.agents.outline_agent import outline_node
from app.agents.content_writer_agent import content_writer_node
from app.agents.critic_agent import critic_node

logger = logging.getLogger(__name__)

def route_after_critic(state: CourseGenState) -> str:
    outline = state.get("outline", {}) or {}
    chapters = outline.get("chapters", [])
    total_chapters = len(chapters)
    chapters_content = state.get("chapters_content", {})

    if total_chapters == 0:
        logger.warning("--- [Graph Router] No chapters found in outline. Terminating workflow -> END ---")
        return END

    curr_idx = state.get("current_chapter_index", 0)
    if curr_idx >= total_chapters:
        logger.info(f"--- [Graph Router] Chapter index {curr_idx} reaches total chapters ({total_chapters}). Finishing -> END. ---")
        return END

    all_approved = True
    for idx in range(total_chapters):
        c_state = chapters_content.get(idx, {})
        if c_state.get("review_status") != "approved":
            all_approved = False
            break

    if all_approved:
        logger.info("--- [Graph Router] All chapters APPROVED. Finishing workflow -> END. ---")
        return END

    logger.info(f"--- [Graph Router] Continuing workflow -> Content Writer for Chapter Index {curr_idx} ---")
    return "content_writer"

workflow = StateGraph(CourseGenState)

workflow.add_node("planner", planner_node)
workflow.add_node("outline", outline_node)
workflow.add_node("content_writer", content_writer_node)
workflow.add_node("critic", critic_node)

workflow.add_edge(START, "planner")
workflow.add_edge("planner", "outline")
workflow.add_edge("outline", "content_writer")
workflow.add_edge("content_writer", "critic")

workflow.add_conditional_edges(
    "critic",
    route_after_critic,
    {
        "content_writer": "content_writer",
        END: END
    }
)

course_gen_graph = workflow.compile()

async def run_course_generation_graph(
    document_text: str,
    filename: str,
    progress_callback: Optional[Callable[[str, int, int, int, Optional[dict]], Awaitable[None]]] = None,
) -> CourseGenState:
    logger.info(f"=== Invoking Multi-Agent Course Generation Graph for '{filename}' ===")
    initial_state: CourseGenState = {
        "document_text": document_text,
        "filename": filename,
        "doc_complexity": "moderate",
        "target_chapter_count": 6,
        "outline": None,
        "chapters_content": {},
        "current_chapter_index": 0,
        "errors": []
    }

    if progress_callback:
        await progress_callback("Analyzing document & planning complexity", 10, 0, 0, None)

    final_state = await course_gen_graph.ainvoke(initial_state)

    if progress_callback:
        outline = final_state.get("outline", {}) or {}
        total = len(outline.get("chapters", []))
        await progress_callback("Course generation complete", 100, total, total, None)

    logger.info("=== Multi-Agent Course Generation Graph Execution Finished ===")
    return final_state
