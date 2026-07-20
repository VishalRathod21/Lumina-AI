import logging
from datetime import date, datetime, timedelta
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.models.course import Course, Chapter, Lesson
from app.models.progress import Progress
from app.models.quiz import QuizAttempt
from app.models.chat import ChatMessage
from app.schemas.dashboard import (
    DashboardResponse,
    DashboardStats,
    DashboardCourseCard,
    generate_thumbnail_color
)

logger = logging.getLogger(__name__)


async def calculate_streak(user_id: str, db: AsyncSession) -> int:
    """
    Calculates consecutive learning streak days going backward from today or yesterday.
    Returns 0 if no activity today or yesterday.
    """
    stmt = (
        select(func.date(Progress.completed_at))
        .where(Progress.user_id == user_id, Progress.completed == True)
        .distinct()
        .order_by(func.date(Progress.completed_at).desc())
    )
    result = await db.execute(stmt)
    activity_dates = [row[0] for row in result.all() if row[0] is not None]

    if not activity_dates:
        return 0

    today = date.today()
    yesterday = today - timedelta(days=1)

    # Convert strings to date objects if returned as strings by SQLite/PostgreSQL
    parsed_dates = set()
    for d in activity_dates:
        if isinstance(d, str):
            try:
                parsed_dates.add(date.fromisoformat(d))
            except ValueError:
                pass
        elif isinstance(d, date):
            parsed_dates.add(d)

    if today not in parsed_dates and yesterday not in parsed_dates:
        return 0

    # Count consecutive days
    current = today if today in parsed_dates else yesterday
    streak = 0
    while current in parsed_dates:
        streak += 1
        current -= timedelta(days=1)

    return streak


async def get_dashboard_data(user_id: str, db: AsyncSession) -> DashboardResponse:
    # 1. Fetch user courses with chapters & lessons
    stmt = (
        select(Course)
        .where(Course.user_id == user_id)
        .options(selectinload(Course.chapters).selectinload(Chapter.lessons))
        .order_by(Course.created_at.desc())
    )
    result = await db.execute(stmt)
    courses = result.scalars().all()

    all_course_cards: List[DashboardCourseCard] = []

    for course in courses:
        # Collect lesson IDs & total count
        lesson_ids = [
            lesson.id
            for chapter in course.chapters
            for lesson in chapter.lessons
        ]
        total_lessons = len(lesson_ids)

        # Compute completion percentage
        completed_count = 0
        if total_lessons > 0:
            prog_stmt = select(func.count(Progress.id)).where(
                Progress.user_id == user_id,
                Progress.course_id == course.id,
                Progress.completed == True
            )
            prog_res = await db.execute(prog_stmt)
            completed_count = prog_res.scalar() or 0
            completion_percentage = round((completed_count / total_lessons) * 100.0, 1)
        else:
            completion_percentage = 0.0

        # Compute quiz average score for this course
        quiz_stmt = select(func.avg(QuizAttempt.score)).where(
            QuizAttempt.user_id == user_id,
            QuizAttempt.course_id == course.id
        )
        quiz_res = await db.execute(quiz_stmt)
        quiz_avg = quiz_res.scalar()
        quiz_avg_score = round(float(quiz_avg), 1) if quiz_avg is not None else None

        # Compute last accessed timestamp from Progress or ChatMessage
        prog_last_stmt = (
            select(Progress.completed_at)
            .where(Progress.user_id == user_id, Progress.course_id == course.id)
            .order_by(Progress.completed_at.desc())
            .limit(1)
        )
        prog_last_res = await db.execute(prog_last_stmt)
        last_prog_at = prog_last_res.scalar()

        chat_last_stmt = (
            select(ChatMessage.created_at)
            .where(ChatMessage.user_id == user_id, ChatMessage.document_id == course.document_id)
            .order_by(ChatMessage.created_at.desc())
            .limit(1)
        )
        chat_last_res = await db.execute(chat_last_stmt)
        last_chat_at = chat_last_res.scalar()

        last_accessed = None
        if last_prog_at and last_chat_at:
            last_accessed = max(last_prog_at, last_chat_at)
        elif last_prog_at:
            last_accessed = last_prog_at
        elif last_chat_at:
            last_accessed = last_chat_at

        all_course_cards.append(
            DashboardCourseCard(
                course_id=course.id,
                title=course.title,
                description=course.description,
                difficulty_level=course.difficulty_level,
                thumbnail_color=generate_thumbnail_color(course.title),
                completion_percentage=completion_percentage,
                total_lessons=total_lessons,
                quiz_average_score=quiz_avg_score,
                last_accessed=last_accessed
            )
        )

    # 2. Sort for recent courses (most recent last_accessed first, nulls last)
    recent_courses = sorted(
        all_course_cards,
        key=lambda c: c.last_accessed if c.last_accessed else datetime.min,
        reverse=True
    )[:5]

    # 3. Overall Stats calculation
    total_courses_count = len(courses)

    tot_comp_stmt = select(func.count(Progress.id)).where(
        Progress.user_id == user_id,
        Progress.completed == True
    )
    tot_comp_res = await db.execute(tot_comp_stmt)
    total_lessons_completed = tot_comp_res.scalar() or 0

    tot_time_stmt = select(func.sum(Progress.time_spent_seconds)).where(
        Progress.user_id == user_id
    )
    tot_time_res = await db.execute(tot_time_stmt)
    sum_seconds = tot_time_res.scalar() or 0.0
    total_time_spent_hours = round(float(sum_seconds) / 3600.0, 2)

    all_quiz_stmt = select(func.avg(QuizAttempt.score)).where(
        QuizAttempt.user_id == user_id
    )
    all_quiz_res = await db.execute(all_quiz_stmt)
    overall_quiz_avg = all_quiz_res.scalar()
    average_quiz_score = round(float(overall_quiz_avg), 1) if overall_quiz_avg is not None else None

    current_streak = await calculate_streak(user_id, db)

    stats = DashboardStats(
        total_courses=total_courses_count,
        total_lessons_completed=total_lessons_completed,
        total_time_spent_hours=total_time_spent_hours,
        average_quiz_score=average_quiz_score,
        current_streak_days=current_streak
    )

    return DashboardResponse(
        stats=stats,
        recent_courses=recent_courses,
        all_courses=all_course_cards
    )
