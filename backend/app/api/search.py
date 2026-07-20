import logging
from typing import List
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.models.course import Course, Chapter, Lesson
from app.schemas.search import SearchResponse, SearchResultItem

logger = logging.getLogger(__name__)

router = APIRouter()


def extract_snippet(text: str, query: str, target_len: int = 150) -> str:
    if not text:
        return ""
    pos = text.lower().find(query.lower())
    if pos == -1:
        snippet = text[:target_len].strip()
        return snippet + ("..." if len(text) > target_len else "")

    half = target_len // 2
    start = max(0, pos - half)
    end = min(len(text), pos + len(query) + half)

    prefix = "..." if start > 0 else ""
    suffix = "..." if end < len(text) else ""
    return prefix + text[start:end].strip() + suffix


@router.get("/", response_model=SearchResponse, status_code=status.HTTP_200_OK)
async def search_courses(
    q: str = Query("", alias="q"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    query_str = q.strip()
    if len(query_str) < 2:
        return SearchResponse(query=query_str, results=[])

    search_pattern = f"%{query_str}%"
    results: List[SearchResultItem] = []

    # 1. Search Chapters
    chap_stmt = (
        select(Chapter, Course)
        .join(Course, Chapter.course_id == Course.id)
        .where(
            Course.user_id == current_user.id,
            or_(
                Chapter.title.ilike(search_pattern),
                Chapter.summary.ilike(search_pattern)
            )
        )
        .limit(20)
    )
    chap_res = await db.execute(chap_stmt)
    chap_rows = chap_res.all()

    for chap, course in chap_rows:
        title_matched = query_str.lower() in chap.title.lower()
        score = 1.0 if title_matched else 0.7
        matched_text = chap.title if title_matched else chap.summary
        snippet = extract_snippet(matched_text, query_str)

        results.append(
            SearchResultItem(
                type="chapter",
                course_id=course.id,
                course_title=course.title,
                chapter_id=chap.id,
                chapter_title=chap.title,
                lesson_id=None,
                lesson_title=None,
                snippet=snippet,
                relevance_score=score
            )
        )

    # 2. Search Lessons
    less_stmt = (
        select(Lesson, Chapter, Course)
        .join(Chapter, Lesson.chapter_id == Chapter.id)
        .join(Course, Chapter.course_id == Course.id)
        .where(
            Course.user_id == current_user.id,
            or_(
                Lesson.title.ilike(search_pattern),
                Lesson.content.ilike(search_pattern),
                Lesson.summary.ilike(search_pattern)
            )
        )
        .limit(20)
    )
    less_res = await db.execute(less_stmt)
    less_rows = less_res.all()

    for lesson, chap, course in less_rows:
        title_matched = query_str.lower() in lesson.title.lower()
        score = 1.0 if title_matched else 0.6
        matched_text = lesson.title if title_matched else lesson.content
        snippet = extract_snippet(matched_text, query_str)

        results.append(
            SearchResultItem(
                type="lesson",
                course_id=course.id,
                course_title=course.title,
                chapter_id=chap.id,
                chapter_title=chap.title,
                lesson_id=lesson.id,
                lesson_title=lesson.title,
                snippet=snippet,
                relevance_score=score
            )
        )

    # Sort results: higher relevance_score first, then limit to 20 total
    sorted_results = sorted(results, key=lambda item: item.relevance_score, reverse=True)[:20]

    return SearchResponse(query=query_str, results=sorted_results)
