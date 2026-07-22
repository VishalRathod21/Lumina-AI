import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.config import settings
from app.core.limiter import limiter
from app.models.user import User
from app.models.document import Document
from app.models.course import Course, Chapter
from app.schemas.course import CourseResponse, CourseListItem
from app.services.course_generator import generate_full_course, LLMGenerationError

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/generate/{document_id}", response_model=CourseResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit(lambda: settings.LLM_RATE_LIMIT)
async def generate_course_from_document(
    request: Request,
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch document and validate owner and readiness
    doc_result = await db.execute(
        select(Document).where(Document.id == document_id, Document.user_id == current_user.id)
    )
    document = doc_result.scalars().first()

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found or access denied."
        )

    if document.status != "ready":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Document is not ready (current status: '{document.status}'). Please wait for text extraction to complete."
        )

    try:
        course = await generate_full_course(document_id, db, current_user.id)
        return course
    except ValueError as val_err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(val_err))
    except LLMGenerationError as llm_err:
        await db.rollback()
        logger.error(f"Course generation failed due to LLM error: {str(llm_err)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while generating course content. Please try again."
        )
    except Exception as exc:
        await db.rollback()
        logger.exception(f"Course generation failed unexpectedly: {str(exc)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An unexpected server error occurred during course generation."
        )


@router.get("/", response_model=List[CourseListItem])
async def list_courses(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Retrieve user courses with chapter counts
    stmt = (
        select(Course)
        .where(Course.user_id == current_user.id)
        .options(selectinload(Course.chapters))
        .order_by(Course.created_at.desc())
    )
    result = await db.execute(stmt)
    courses = result.scalars().all()

    course_items = []
    for c in courses:
        course_items.append(
            CourseListItem(
                id=c.id,
                title=c.title,
                description=c.description,
                difficulty_level=c.difficulty_level,
                chapter_count=len(c.chapters),
                created_at=c.created_at
            )
        )
    return course_items


@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(
    course_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Course)
        .where(Course.id == course_id, Course.user_id == current_user.id)
        .options(selectinload(Course.chapters).selectinload(Chapter.lessons))
    )
    result = await db.execute(stmt)
    course = result.scalars().first()

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found or access denied."
        )

    return course
