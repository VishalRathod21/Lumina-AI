"""
Mindmap Generator — Deterministic Python Generator. ZERO LLM calls.

Constructs structured mindmap directly from Course -> Chapter -> Lesson hierarchy in DB.
"""
import logging
from typing import Dict, Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.models.course import Course, Chapter

logger = logging.getLogger(__name__)


async def generate_mindmap(course_id: str, db: AsyncSession) -> Dict[str, Any]:
    """Generates structured mindmap deterministically in Python. Zero LLM calls."""
    result = await db.execute(
        select(Course)
        .where(Course.id == str(course_id))
        .options(selectinload(Course.chapters).selectinload(Chapter.lessons))
    )
    course = result.scalars().first()
    if not course:
        raise ValueError(f"Course '{course_id}' not found.")

    nodes = []
    cross_links = []

    # Level 0: Root node
    root = {"id": "root", "label": course.title}

    prev_ch_id = None
    for c_idx, ch in enumerate(course.chapters):
        ch_node_id = f"ch_{ch.id}"
        nodes.append({
            "id": ch_node_id,
            "label": ch.title,
            "parent_id": "root",
            "level": 1,
            "description": ch.summary or f"Chapter {c_idx + 1}"
        })

        if prev_ch_id:
            cross_links.append({
                "from_id": prev_ch_id,
                "to_id": ch_node_id,
                "relationship": "prerequisite"
            })
        prev_ch_id = ch_node_id

        for l_idx, lesson in enumerate(ch.lessons):
            les_node_id = f"les_{lesson.id}"
            nodes.append({
                "id": les_node_id,
                "label": lesson.title,
                "parent_id": ch_node_id,
                "level": 2,
                "description": lesson.summary or f"Lesson {l_idx + 1}"
            })

    logger.info(f"Mindmap for course '{course_id}': Generated {len(nodes)} nodes deterministically | 0 API calls")
    return {
        "root": root,
        "nodes": nodes,
        "cross_links": cross_links
    }
