import logging
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.models.course import Course, Chapter, Lesson
from app.models.progress import Progress
from app.schemas.progress import (
    LessonProgressUpdate,
    LessonProgressResponse,
    CourseProgressResponse,
    ChapterProgressSummary,
    LessonProgressSummary
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/lesson/{lesson_id}", response_model=LessonProgressResponse)
async def update_lesson_progress(
    lesson_id: str,
    payload: LessonProgressUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify lesson exists and belongs to a course owned by current_user
    lesson_res = await db.execute(
        select(Lesson)
        .join(Chapter, Lesson.chapter_id == Chapter.id)
        .join(Course, Chapter.course_id == Course.id)
        .where(Lesson.id == lesson_id, Course.user_id == current_user.id)
        .options(selectinload(Lesson.chapter))
    )
    lesson = lesson_res.scalars().first()
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found or access denied.")

    course_id = lesson.chapter.course_id if (lesson.chapter and hasattr(lesson.chapter, 'course_id')) else None

    # Query existing progress record
    prog_res = await db.execute(
        select(Progress).where(Progress.user_id == current_user.id, Progress.lesson_id == lesson_id)
    )
    prog = prog_res.scalars().first()

    now = datetime.now(timezone.utc)
    if not prog:
        prog = Progress(
            user_id=current_user.id,
            course_id=course_id,
            lesson_id=lesson_id,
            completed=payload.completed,
            time_spent_seconds=payload.time_spent_seconds,
            completed_at=now if payload.completed else None
        )
        db.add(prog)
    else:
        prog.completed = payload.completed
        prog.time_spent_seconds += payload.time_spent_seconds
        if payload.completed and not prog.completed_at:
            prog.completed_at = now
        elif not payload.completed:
            prog.completed_at = None

    await db.commit()
    await db.refresh(prog)
    return prog


@router.get("/course/{course_id}", response_model=CourseProgressResponse)
async def get_course_progress(
    course_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch course with chapters and lessons
    stmt = (
        select(Course)
        .where(Course.id == course_id, Course.user_id == current_user.id)
        .options(selectinload(Course.chapters).selectinload(Chapter.lessons))
    )
    c_res = await db.execute(stmt)
    course = c_res.scalars().first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found.")

    # Fetch all user progress records
    p_res = await db.execute(
        select(Progress).where(Progress.user_id == current_user.id)
    )
    user_progresses = {p.lesson_id: p for p in p_res.scalars().all()}

    total_lessons = 0
    completed_lessons = 0
    chapter_summaries = []

    for ch in course.chapters:
        ch_lessons = ch.lessons
        ch_total = len(ch_lessons)
        ch_completed = 0
        lesson_summaries = []

        for l in ch_lessons:
            total_lessons += 1
            p = user_progresses.get(l.id)
            is_comp = p.completed if p else False
            ts = p.time_spent_seconds if p else 0
            if is_comp:
                completed_lessons += 1
                ch_completed += 1

            lesson_summaries.append(
                LessonProgressSummary(
                    lesson_id=l.id,
                    completed=is_comp,
                    time_spent_seconds=ts
                )
            )

        chapter_summaries.append(
            ChapterProgressSummary(
                chapter_id=ch.id,
                total_lessons=ch_total,
                completed_lessons=ch_completed,
                lessons=lesson_summaries
            )
        )

    percentage = round((completed_lessons / total_lessons * 100), 1) if total_lessons > 0 else 0.0

    return CourseProgressResponse(
        total_lessons=total_lessons,
        completed_lessons=completed_lessons,
        completion_percentage=percentage,
        chapters=chapter_summaries
    )


@router.get("/lesson/{lesson_id}", response_model=LessonProgressResponse)
async def get_lesson_progress(
    lesson_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    prog_res = await db.execute(
        select(Progress).where(Progress.user_id == current_user.id, Progress.lesson_id == lesson_id)
    )
    prog = prog_res.scalars().first()
    if not prog:
        return LessonProgressResponse(
            id="",
            user_id=current_user.id,
            lesson_id=lesson_id,
            completed=False,
            time_spent_seconds=0,
            completed_at=None
        )
    return prog
