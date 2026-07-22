"""
Flashcard Generator — Hybrid Deterministic + LLM Generator.

Reuses existing lesson key takeaways and summaries first (0 API calls).
Falls back to a single LLM call only if content is sparse.
"""
import uuid
import logging
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.models.course import Chapter
from app.models.flashcard import Flashcard
from app.services.llm_router import call_llm, LLMProvider
from app.services.llm_client import safe_json_parse

logger = logging.getLogger(__name__)


async def generate_flashcards(
    chapter_id: str | uuid.UUID,
    db: AsyncSession,
    count: int = 10,
) -> List[Flashcard]:
    """Generates flashcards for a chapter. Reuses existing key takeaways when possible."""
    chap_id_str = str(chapter_id)
    result = await db.execute(
        select(Chapter).where(Chapter.id == chap_id_str).options(selectinload(Chapter.lessons))
    )
    chapter = result.scalars().first()
    if not chapter:
        raise ValueError(f"Chapter '{chap_id_str}' not found.")

    created: List[Flashcard] = []

    # 1. Deterministic Extraction from existing key takeaways
    deterministic_cards = []
    for lesson in chapter.lessons:
        for takeaway in (lesson.key_takeaways or []):
            if len(takeaway.strip()) > 10:
                deterministic_cards.append({
                    "front": f"What is the key takeaway regarding {lesson.title}?",
                    "back": takeaway,
                    "difficulty": "medium"
                })

    if len(deterministic_cards) >= count // 2:
        logger.info(f"Flashcard Generator: Generating {min(count, len(deterministic_cards))} flashcards deterministically from takeaways | 0 API calls")
        for card_data in deterministic_cards[:count]:
            fc = Flashcard(
                id=str(uuid.uuid4()),
                chapter_id=chap_id_str,
                front=card_data["front"],
                back=card_data["back"],
                difficulty=card_data["difficulty"],
            )
            db.add(fc)
            created.append(fc)

        await db.commit()
        for c in created:
            await db.refresh(c)
        return created

    # 2. LLM Generation fallback if takeaways are sparse
    lessons_ctx = "\n".join([
        f"- {l.title}: Takeaways ({', '.join(l.key_takeaways or [])}) | Content snippet: {' '.join((l.content or '').split()[:150])}"
        for l in chapter.lessons
    ]) if chapter.lessons else chapter.summary

    from app.core.prompts import PROMPTS
    system_prompt, user_prompt, _ = PROMPTS["flashcards"].format(
        chapter_title=chapter.title,
        lessons_ctx=lessons_ctx[:4000],
        count=count
    )

    raw = await call_llm(user_prompt, system_prompt=system_prompt, preferred_provider=LLMProvider.GEMINI, json_mode=True, task="flashcard")
    parsed = safe_json_parse(raw)
    raw_cards = parsed.get("flashcards", [])

    for card in raw_cards:
        diff = card.get("difficulty", "medium")
        if diff not in ("easy", "medium", "hard"):
            diff = "medium"
        fc = Flashcard(
            id=str(uuid.uuid4()),
            chapter_id=chap_id_str,
            front=card.get("front", "Question"),
            back=card.get("back", "Answer"),
            difficulty=diff,
        )
        db.add(fc)
        created.append(fc)

    await db.commit()
    for c in created:
        await db.refresh(c)

    logger.info(f"Generated {len(created)} flashcards via LLM for chapter {chap_id_str} | 1 API call")
    return created
