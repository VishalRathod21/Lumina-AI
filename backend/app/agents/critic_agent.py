"""
Critic Agent — Pure Python validation. ZERO LLM calls.

Validates generated chapter content using deterministic checks:
- Are lessons non-empty?
- Does content have sufficient length?
- Do key_takeaways and examples exist?

If validation passes → approved.
If validation fails and revision_count < 1 → needs_revision with Python-generated feedback.
Force-approves after 1 revision to prevent loops.
"""
import logging
from typing import Dict, Any
from app.agents.state import CourseGenState

logger = logging.getLogger(__name__)


def critic_node(state: CourseGenState) -> Dict[str, Any]:
    """Pure-Python critic. No LLM call — deterministic validation only."""
    current_idx = state.get("current_chapter_index", 0)
    logger.info(f"--- [Node: Critic] Chapter {current_idx} (Python Validation) ---")

    outline = state.get("outline", {}) or {}
    chapters = outline.get("chapters", [])
    chapter_data = chapters[current_idx] if current_idx < len(chapters) else {}
    chapter_title = chapter_data.get("title", f"Chapter {current_idx + 1}")

    chapters_content = dict(state.get("chapters_content", {}))
    chapter_state = dict(chapters_content.get(current_idx, {}))
    lessons = chapter_state.get("lessons", [])
    revision_count = chapter_state.get("revision_count", 0)
    errors = list(state.get("errors", []))
    next_idx = current_idx

    # ---------- Deterministic validation ----------
    issues = []

    if not lessons:
        issues.append("No lessons generated.")
    else:
        for i, lesson in enumerate(lessons):
            content = lesson.get("content", "")
            if len(content.split()) < 50:
                issues.append(f"Lesson {i+1} '{lesson.get('title', '')}' content too short ({len(content.split())} words, need 50+).")
            if not lesson.get("key_takeaways"):
                issues.append(f"Lesson {i+1} missing key_takeaways.")
            if not lesson.get("summary"):
                issues.append(f"Lesson {i+1} missing summary.")

    is_approved = len(issues) == 0

    if is_approved:
        chapter_state["review_status"] = "approved"
        chapter_state["review_feedback"] = None
        logger.info(f"Critic: Chapter {current_idx+1} '{chapter_title}' APPROVED (Python validation) | 0 API calls")
        if current_idx < len(chapters) - 1:
            next_idx = current_idx + 1
    else:
        if revision_count < 1:
            feedback = "; ".join(issues)
            chapter_state["review_status"] = "needs_revision"
            chapter_state["review_feedback"] = feedback
            chapter_state["revision_count"] = revision_count + 1
            logger.info(f"Critic: Chapter {current_idx+1} REJECTED (Rev {chapter_state['revision_count']}/1): {feedback}")
        else:
            # Force-approve after 1 revision to prevent loops
            chapter_state["review_status"] = "approved"
            chapter_state["review_feedback"] = None
            msg = f"Force-approved Chapter {current_idx+1} after {revision_count} revision(s)."
            errors.append(msg)
            logger.warning(f"Critic: {msg}")
            if current_idx < len(chapters) - 1:
                next_idx = current_idx + 1

    chapters_content[current_idx] = chapter_state

    return {
        "chapters_content": chapters_content,
        "current_chapter_index": next_idx,
        "errors": errors,
    }
