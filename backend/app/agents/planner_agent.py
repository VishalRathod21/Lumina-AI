"""
Planner Agent — Pure Python heuristic. ZERO LLM calls.

Determines doc_complexity and target_chapter_count from word count alone.
"""
import logging
from typing import Dict, Any
from app.agents.state import CourseGenState

logger = logging.getLogger(__name__)


def planner_node(state: CourseGenState) -> Dict[str, Any]:
    """Pure-Python planner. No LLM call — deterministic heuristic only."""
    logger.info("--- [Node: Planner] Entering Planner Node (Pure Python) ---")
    doc_text = state.get("document_text", "")
    filename = state.get("filename", "")
    words = doc_text.split()
    word_count = len(words)

    if word_count < 3000:
        doc_complexity = "simple"
        target_chapter_count = 3
    elif word_count < 8000:
        doc_complexity = "simple"
        target_chapter_count = 4
    elif word_count < 15000:
        doc_complexity = "moderate"
        target_chapter_count = 6
    elif word_count < 30000:
        doc_complexity = "moderate"
        target_chapter_count = 8
    else:
        doc_complexity = "complex"
        target_chapter_count = 10

    logger.info(
        f"Planner Decision (Heuristic): '{filename}' ({word_count} words) -> "
        f"complexity='{doc_complexity}', chapters={target_chapter_count} | 0 API calls"
    )

    return {
        "doc_complexity": doc_complexity,
        "target_chapter_count": target_chapter_count,
    }
