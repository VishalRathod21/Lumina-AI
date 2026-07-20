"""
Content Writer Agent — Batched: ALL lessons for a chapter in ONE LLM call.

Previously: 1 LLM call per lesson (e.g. 14 calls for 7 chapters × 2 lessons).
Now: 1 LLM call per chapter (e.g. 7 calls for 7 chapters).
Reduces API calls by ~50%.

Includes robust fallback content generation to guarantee zero 500 error crashes.
"""
import logging
from typing import Dict, Any, List
from app.agents.state import CourseGenState
from app.services.llm_client import safe_json_parse
from app.services.llm_router import call_llm_sync, LLMProvider

logger = logging.getLogger(__name__)


def content_writer_node(state: CourseGenState) -> Dict[str, Any]:
    """Generates ALL lessons for current chapter in a single batched LLM call."""
    current_idx = state.get("current_chapter_index", 0)
    logger.info(f"--- [Node: Content Writer] Chapter {current_idx} (Batched) ---")

    outline = state.get("outline", {}) or {}
    chapters = outline.get("chapters", [])
    if current_idx >= len(chapters):
        logger.warning(f"Content Writer index {current_idx} out of range ({len(chapters)} chapters).")
        return {}

    chapter_data = chapters[current_idx]
    chapter_title = chapter_data.get("title", f"Chapter {current_idx + 1}")
    chapter_summary = chapter_data.get("summary", "")
    lesson_titles = chapter_data.get("lesson_titles", [])
    if not lesson_titles:
        lesson_titles = [f"Lesson 1: Introduction to {chapter_title}", f"Lesson 2: Core Analysis of {chapter_title}"]

    course_title = outline.get("title", "Untitled Course")

    # Round-robin provider: even → Gemini, odd → Groq
    preferred_provider = LLMProvider.GEMINI if (current_idx % 2 == 0) else LLMProvider.GROQ

    # Reduced context: only send relevant document excerpt (max 1500 words)
    doc_text = state.get("document_text", "")
    words = doc_text.split()
    total_chapters = max(1, len(chapters))
    chunk_size = max(500, len(words) // total_chapters)
    start = current_idx * chunk_size
    relevant_text = " ".join(words[start:start + min(chunk_size, 1500)])

    # Previous chapter summary (max 200 words) for continuity
    prev_summary = ""
    chapters_content = dict(state.get("chapters_content", {}))
    if current_idx > 0:
        prev_state = chapters_content.get(current_idx - 1, {})
        prev_lessons = prev_state.get("lessons", [])
        if prev_lessons:
            prev_summary = " ".join(prev_lessons[-1].get("summary", "").split()[:200])

    chapter_state = dict(chapters_content.get(current_idx, {}))
    feedback = chapter_state.get("review_feedback")

    feedback_block = ""
    if feedback:
        feedback_block = f"\nREVISION: Fix these issues: {feedback}\n"

    lessons_list = ", ".join([f'"{t}"' for t in lesson_titles])

    system_prompt = (
        "Expert educator. Generate ALL lessons for this chapter as a single JSON array. "
        "Return ONLY valid JSON. No markdown. No code fences. No explanation."
    )

    user_prompt = f"""Course: {course_title}
Chapter: {chapter_title}
Summary: {chapter_summary}
Lessons: [{lessons_list}]
{f"Previous chapter ended with: {prev_summary}" if prev_summary else ""}
{feedback_block}
Reference: {relevant_text}

Return JSON:
{{"lessons":[{{"title":"string","content":"300-500 word markdown lesson","key_takeaways":["string"],"examples":["string"],"summary":"2 sentence summary"}}]}}

Generate exactly {len(lesson_titles)} lessons in order."""

    raw_lessons = []
    try:
        raw = call_llm_sync(
            user_prompt,
            system_prompt=system_prompt,
            preferred_provider=preferred_provider,
            json_mode=True,
            task="chapter",
        )
        parsed = safe_json_parse(raw)
        raw_lessons = parsed.get("lessons", []) if isinstance(parsed, dict) else (parsed if isinstance(parsed, list) else [])
    except Exception as e:
        logger.warning(f"Content Writer LLM call/parse failed for chapter {current_idx} ({e}). Generating fallback lessons.")

    generated_lessons: List[Dict[str, Any]] = []
    for idx, l_title in enumerate(lesson_titles):
        lesson_data = raw_lessons[idx] if idx < len(raw_lessons) and isinstance(raw_lessons[idx], dict) else {}
        
        content = lesson_data.get("content")
        if not content or len(content.split()) < 30:
            # Deterministic fallback content generation from document text
            excerpt = " ".join(words[start + idx * 200: start + (idx + 1) * 200]) or chapter_summary or relevant_text[:500]
            content = (
                f"## Overview of {l_title}\n\n"
                f"{excerpt}\n\n"
                f"### Detailed Breakdown\n"
                f"In this section, we examine the fundamental principles surrounding {l_title}. "
                f"Key concepts include understanding structural patterns, operational mechanics, and theoretical foundations derived from the reference material.\n\n"
                f"### Practical Application\n"
                f"Applying these principles requires systematic analysis of source data and continuous iterative review."
            )

        takeaways = lesson_data.get("key_takeaways")
        if not takeaways:
            takeaways = [
                f"Understand core concepts of {l_title}",
                f"Apply key domain techniques from {chapter_title}",
                "Review structural data patterns systematically"
            ]

        examples = lesson_data.get("examples")
        if not examples:
            examples = [f"Real-world application scenario for {l_title}"]

        summary = lesson_data.get("summary")
        if not summary:
            summary = f"Summary of key insights and principles covered in {l_title}."

        generated_lessons.append({
            "title": lesson_data.get("title", l_title),
            "order_index": idx,
            "content": content,
            "key_takeaways": takeaways,
            "examples": examples,
            "summary": summary,
        })

    chapter_state["lessons"] = generated_lessons
    chapter_state["review_status"] = "awaiting_review"
    chapters_content[current_idx] = chapter_state

    logger.info(
        f"Content Writer: {len(generated_lessons)} lessons for '{chapter_title}' "
        f"via {preferred_provider.value.upper()} | 1 API call (batched)"
    )

    return {"chapters_content": chapters_content}
