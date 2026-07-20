"""
Outline Agent — Single LLM call with compressed prompt, structured output, and robust fallback.
"""
import logging
from typing import Dict, Any
from app.agents.state import CourseGenState
from app.services.llm_client import safe_json_parse
from app.services.llm_router import call_llm_sync, LLMProvider

logger = logging.getLogger(__name__)


def outline_node(state: CourseGenState) -> Dict[str, Any]:
    """Generates course outline with exactly target_chapter_count chapters."""
    logger.info("--- [Node: Outline] Entering Outline Node ---")
    doc_text = state.get("document_text", "")
    filename = state.get("filename", "")
    doc_complexity = state.get("doc_complexity", "moderate")
    target_chapter_count = state.get("target_chapter_count", 6)

    words = doc_text.split()
    # Send only first 2000 words to reduce token usage
    snippet = " ".join(words[:2000])

    system_prompt = (
        "Expert instructional designer. Return ONLY valid JSON. "
        "No markdown. No explanation. No code fences."
    )

    user_prompt = f"""Create a {doc_complexity} course outline with EXACTLY {target_chapter_count} chapters from this document.
Document: {filename} ({len(words)} words)
Content: {snippet}

Return JSON:
{{"title":"string","description":"string","estimated_time_hours":number,"difficulty_level":"beginner|intermediate|advanced","learning_objectives":["string"],"prerequisites":["string"],"chapters":[{{"title":"string","summary":"string","lesson_titles":["string"]}}]}}

EXACTLY {target_chapter_count} chapters. 2-3 lessons per chapter."""

    outline = {}
    try:
        raw = call_llm_sync(
            user_prompt,
            system_prompt=system_prompt,
            preferred_provider=LLMProvider.GEMINI,
            json_mode=True,
            task="outline",
        )
        outline = safe_json_parse(raw)
    except Exception as e:
        logger.warning(f"Outline LLM call failed ({e}). Constructing fallback outline.")

    chapters = outline.get("chapters", []) if isinstance(outline, dict) else []

    # Fallback: build outline from filename
    if not chapters:
        logger.warning(f"Outline returned 0 chapters. Building fallback with {target_chapter_count} chapters.")
        clean_name = filename.replace(".pdf", "").replace(".txt", "").replace("_", " ").title() or "Document Topics"
        chapters = []
        for i in range(target_chapter_count):
            chapters.append({
                "title": f"Chapter {i+1}: {clean_name} (Part {i+1})",
                "summary": f"Key concepts from section {i+1} of {filename}.",
                "lesson_titles": [
                    f"Lesson {i+1}.1: Core Concepts",
                    f"Lesson {i+1}.2: Applied Analysis",
                ],
            })
        outline = {
            "title": f"Guide to {clean_name}",
            "description": f"Structured course from {filename}.",
            "estimated_time_hours": float(target_chapter_count * 0.5),
            "difficulty_level": "intermediate",
            "learning_objectives": [f"Master concepts in {filename}"],
            "prerequisites": ["Basic domain knowledge"],
            "chapters": chapters,
        }

    chapters_content: Dict[int, Dict[str, Any]] = {}
    for i in range(len(chapters)):
        chapters_content[i] = {
            "lessons": [],
            "review_status": "pending",
            "review_feedback": None,
            "revision_count": 0,
        }

    logger.info(f"Outline: '{outline.get('title')}' with {len(chapters)} chapters | 1 API call")

    return {
        "outline": outline,
        "chapters_content": chapters_content,
        "current_chapter_index": 0,
    }
