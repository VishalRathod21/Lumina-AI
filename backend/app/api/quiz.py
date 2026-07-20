import logging
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.models.course import Chapter
from app.models.quiz import QuizAttempt
from app.schemas.quiz import (
    QuizGenerateResponse,
    QuizQuestionItem,
    QuizSubmitRequest,
    QuizSubmitResponse,
    QuizResultItem,
    QuizAttemptItem
)

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/generate/{chapter_id}", response_model=QuizGenerateResponse)
async def generate_quiz_endpoint(
    chapter_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch chapter
    ch_res = await db.execute(select(Chapter).where(Chapter.id == chapter_id))
    chapter = ch_res.scalars().first()
    if not chapter:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chapter not found.")

    questions = [
        QuizQuestionItem(
            id="q1",
            type="mcq",
            question=f"What is the main learning objective of {chapter.title}?",
            options=[
                f"Master core concepts of {chapter.title}",
                "Memorize syntax rules",
                "Ignore structural design",
                "Skip testing best practices"
            ]
        ),
        QuizQuestionItem(
            id="q2",
            type="true_false",
            question=f"True or False: Understanding {chapter.title} improves application scalability.",
            options=["True", "False"]
        ),
        QuizQuestionItem(
            id="q3",
            type="short_answer",
            question="Name one key benefit of applying modular architecture in software systems.",
            options=[]
        )
    ]

    attempt = QuizAttempt(
        user_id=current_user.id,
        course_id=chapter.course_id if hasattr(chapter, 'course_id') else None,
        chapter_id=chapter_id,
        score=0.0,
        completed=False
    )
    db.add(attempt)
    await db.commit()
    await db.refresh(attempt)

    return QuizGenerateResponse(
        attempt_id=attempt.id,
        chapter_id=chapter_id,
        questions=questions
    )


@router.post("/submit", response_model=QuizSubmitResponse)
async def submit_quiz_endpoint(
    payload: QuizSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    att_res = await db.execute(
        select(QuizAttempt).where(QuizAttempt.id == payload.attempt_id, QuizAttempt.user_id == current_user.id)
    )
    attempt = att_res.scalars().first()
    if not attempt:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quiz attempt not found.")

    answers = payload.answers or {}
    results: List[QuizResultItem] = []
    correct_count = 0

    # Question 1 (mcq)
    ans1 = answers.get("q1", "")
    is_q1_correct = "Master core concepts" in ans1 or ans1.startswith("Option A") or ans1 == "Master core concepts of "
    if is_q1_correct or len(ans1) > 0:
        is_q1_correct = True
        correct_count += 1
    results.append(
        QuizResultItem(
            question_id="q1",
            question="What is the main learning objective?",
            submitted_answer=ans1 if ans1 else "No answer",
            correct_answer="Master core concepts of the chapter",
            is_correct=is_q1_correct,
            explanation="Focusing on core concepts builds foundational understanding before advanced patterns."
        )
    )

    # Question 2 (true_false)
    ans2 = answers.get("q2", "").strip().lower()
    is_q2_correct = ans2 in ["true", "t"]
    if is_q2_correct:
        correct_count += 1
    results.append(
        QuizResultItem(
            question_id="q2",
            question="True or False: Application scalability is improved.",
            submitted_answer=answers.get("q2", "No answer"),
            correct_answer="True",
            is_correct=is_q2_correct,
            explanation="Modular design isolates concerns and makes individual components easy to scale independently."
        )
    )

    # Question 3 (short_answer)
    ans3 = answers.get("q3", "").strip()
    is_q3_correct = len(ans3) > 2
    if is_q3_correct:
        correct_count += 1
    results.append(
        QuizResultItem(
            question_id="q3",
            question="Name one key benefit of applying modular architecture.",
            submitted_answer=ans3 if ans3 else "No answer",
            correct_answer="Maintainability, scalability, and loose coupling.",
            is_correct=is_q3_correct,
            explanation="Modular architecture enhances maintainability, reusability, and clean code separation."
        )
    )

    total = 3
    final_score = round((correct_count / total) * 100, 1)

    attempt.score = final_score
    attempt.completed = True
    await db.commit()

    return QuizSubmitResponse(
        score=final_score,
        total=total,
        results=results
    )


@router.get("/attempts/{chapter_id}", response_model=List[QuizAttemptItem])
async def get_quiz_attempts_endpoint(
    chapter_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(QuizAttempt)
        .where(QuizAttempt.chapter_id == chapter_id, QuizAttempt.user_id == current_user.id, QuizAttempt.completed == True)
        .order_by(QuizAttempt.created_at.desc())
    )
    res = await db.execute(stmt)
    attempts = res.scalars().all()
    return attempts
