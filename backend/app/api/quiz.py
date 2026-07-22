import logging
import uuid
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.config import settings
from app.core.limiter import limiter
from app.core.prompts import PROMPTS
from app.models.user import User
from app.models.course import Course, Chapter
from app.models.quiz import QuizAttempt
from app.schemas.quiz import (
    QuizGenerateResponse,
    QuizQuestionItem,
    QuizSubmitRequest,
    QuizSubmitResponse,
    QuizResultItem,
    QuizAttemptItem
)
from app.services.llm_router import call_llm, LLMProvider
from app.services.llm_client import safe_json_parse

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/generate/{chapter_id}", response_model=QuizGenerateResponse)
@limiter.limit(lambda: settings.LLM_RATE_LIMIT)
async def generate_quiz_endpoint(
    request: Request,
    chapter_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch chapter with lessons and verify user ownership via parent course
    ch_res = await db.execute(
        select(Chapter)
        .options(selectinload(Chapter.lessons))
        .join(Course, Chapter.course_id == Course.id)
        .where(Chapter.id == chapter_id, Course.user_id == current_user.id)
    )
    chapter = ch_res.scalars().first()
    if not chapter:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chapter not found or access denied.")

    # Combine real lesson content
    lesson_contents = "\n\n".join([
        f"Lesson: {l.title}\nContent:\n{l.content}\nTakeaways: {', '.join(l.key_takeaways or [])}"
        for l in chapter.lessons
    ]) if chapter.lessons else chapter.summary

    questions_data: List[Dict[str, Any]] = []

    try:
        sys_prompt, user_prompt, _ = PROMPTS["quiz"].format(
            chapter_title=chapter.title,
            lesson_contents=lesson_contents[:8000]
        )
        raw = await call_llm(
            user_prompt,
            system_prompt=sys_prompt,
            preferred_provider=LLMProvider.GEMINI,
            json_mode=True,
            task="quiz"
        )
        parsed = safe_json_parse(raw)
        if isinstance(parsed, dict) and "questions" in parsed:
            questions_data = parsed["questions"]
        elif isinstance(parsed, list):
            questions_data = parsed
    except Exception as e:
        logger.warning(f"LLM quiz generation failed for chapter {chapter_id}: {e}. Building fallback questions.")

    # Content-grounded fallback if LLM call fails or returns empty questions
    if not questions_data:
        lessons_list = chapter.lessons or []
        fallback_q1_title = lessons_list[0].title if lessons_list else chapter.title
        fallback_q2_title = lessons_list[1].title if len(lessons_list) > 1 else chapter.title

        questions_data = [
            {
                "id": "q1",
                "type": "mcq",
                "question": f"What is a primary topic covered in '{fallback_q1_title}'?",
                "options": [
                    f"Core principles and mechanics of {fallback_q1_title}",
                    "Unrelated external hardware configuration",
                    "Deprecating user access permissions",
                    "Bypassing data storage validation"
                ],
                "correct_answer": f"Core principles and mechanics of {fallback_q1_title}",
                "explanation": f"The lesson focuses on the core principles and mechanics of {fallback_q1_title}."
            },
            {
                "id": "q2",
                "type": "true_false",
                "question": f"True or False: Systematic review of {chapter.title} principles enhances system reliability.",
                "options": ["True", "False"],
                "correct_answer": "True",
                "explanation": f"Applying structured domain concepts from {chapter.title} directly improves system stability."
            },
            {
                "id": "q3",
                "type": "mcq",
                "question": f"Which approach is emphasized for practical application of {fallback_q2_title}?",
                "options": [
                    "Iterative validation and systematic analysis",
                    "Random guess work without testing",
                    "Hardcoding temporary values in production",
                    "Ignoring structural constraints"
                ],
                "correct_answer": "Iterative validation and systematic analysis",
                "explanation": "Iterative analysis ensures proper implementation and operational efficiency."
            },
            {
                "id": "q4",
                "type": "short_answer",
                "question": f"Briefly explain the primary learning goal of {chapter.title}.",
                "options": [],
                "correct_answer": f"Understand and apply the fundamental concepts and practical mechanics of {chapter.title}.",
                "explanation": f"Learners should master both conceptual knowledge and practical implementation of {chapter.title}."
            },
            {
                "id": "q5",
                "type": "true_false",
                "question": f"True or False: Case studies in {chapter.title} demonstrate enterprise architectural patterns.",
                "options": ["True", "False"],
                "correct_answer": "True",
                "explanation": "Worked examples and case studies highlight real-world enterprise design patterns."
            }
        ]

    # Store complete question data (with correct_answer & explanation) in QuizAttempt
    attempt = QuizAttempt(
        user_id=current_user.id,
        course_id=chapter.course_id,
        chapter_id=chapter_id,
        score=0.0,
        total_questions=len(questions_data),
        correct_answers=0,
        questions_data=questions_data,
        completed=False
    )
    db.add(attempt)
    await db.commit()
    await db.refresh(attempt)

    # Format questions for client (omit correct_answer/explanation from generate response)
    client_questions = [
        QuizQuestionItem(
            id=q.get("id", f"q{idx+1}"),
            type=q.get("type", "mcq"),
            question=q.get("question", ""),
            options=q.get("options", [])
        )
        for idx, q in enumerate(questions_data)
    ]

    return QuizGenerateResponse(
        attempt_id=attempt.id,
        chapter_id=chapter_id,
        questions=client_questions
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
    questions_data = attempt.questions_data or []
    results: List[QuizResultItem] = []
    correct_count = 0

    for q in questions_data:
        q_id = q.get("id", "")
        q_type = q.get("type", "mcq")
        q_text = q.get("question", "")
        expected_ans = str(q.get("correct_answer", "")).strip()
        explanation = q.get("explanation", "Reference question details.")
        submitted_ans = str(answers.get(q_id, "")).strip()

        is_correct = False

        if not submitted_ans:
            is_correct = False
        elif q_type in ("mcq", "true_false"):
            s_low = submitted_ans.lower()
            e_low = expected_ans.lower()
            if s_low == e_low:
                is_correct = True
            elif e_low in s_low or s_low in e_low:
                is_correct = True
        elif q_type == "short_answer":
            # Use LLM evaluation if available
            try:
                eval_sys, eval_user, _ = PROMPTS["quiz_eval"].format(
                    question=q_text,
                    correct_answer=expected_ans,
                    submitted_answer=submitted_ans
                )
                eval_raw = await call_llm(
                    eval_user,
                    system_prompt=eval_sys,
                    preferred_provider=LLMProvider.GEMINI,
                    json_mode=True,
                    task="quiz"
                )
                eval_parsed = safe_json_parse(eval_raw)
                if isinstance(eval_parsed, dict):
                    is_correct = bool(eval_parsed.get("is_correct", False))
                    if eval_parsed.get("explanation"):
                        explanation = eval_parsed.get("explanation")
            except Exception as eval_err:
                logger.warning(f"LLM short_answer evaluation failed: {eval_err}. Using keyword fallback.")
                keywords = [w.lower() for w in expected_ans.split() if len(w) > 4]
                if keywords and any(kw in submitted_ans.lower() for kw in keywords):
                    is_correct = True
                elif len(submitted_ans) > 10:
                    is_correct = True

        if is_correct:
            correct_count += 1

        results.append(
            QuizResultItem(
                question_id=q_id,
                question=q_text,
                submitted_answer=submitted_ans if submitted_ans else "No answer",
                correct_answer=expected_ans,
                is_correct=is_correct,
                explanation=explanation
            )
        )

    total = len(questions_data) if questions_data else 1
    final_score = round((correct_count / total) * 100, 1)

    attempt.score = final_score
    attempt.total_questions = total
    attempt.correct_answers = correct_count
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
    # Verify chapter ownership via parent course
    ch_res = await db.execute(
        select(Chapter)
        .join(Course, Chapter.course_id == Course.id)
        .where(Chapter.id == chapter_id, Course.user_id == current_user.id)
    )
    if not ch_res.scalars().first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chapter not found or access denied.")

    stmt = (
        select(QuizAttempt)
        .where(QuizAttempt.chapter_id == chapter_id, QuizAttempt.user_id == current_user.id, QuizAttempt.completed == True)
        .order_by(QuizAttempt.created_at.desc())
    )
    res = await db.execute(stmt)
    attempts = res.scalars().all()
    return attempts
