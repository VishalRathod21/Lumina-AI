import logging
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api.deps import get_current_user
from app.core.database import get_db
from app.core.config import settings
from app.core.limiter import limiter
from app.models.user import User
from app.models.course import Course
from app.schemas.mindmap import MindmapResponse
from app.services.mindmap_generator import generate_mindmap

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("/{course_id}", response_model=MindmapResponse)
async def get_course_mindmap(
    course_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Returns course mind map. Fetches from course.mindmap_data cache if available;
    otherwise generates and persists mind map.
    """
    res = await db.execute(select(Course).where(Course.id == course_id, Course.user_id == current_user.id))
    course = res.scalars().first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found or access denied.")

    if course.mindmap_data:
        logger.info(f"Returning cached mind map for course {course_id}")
        return course.mindmap_data

    try:
        mindmap_data = await generate_mindmap(course_id, db)
        course.mindmap_data = mindmap_data
        await db.commit()
        return mindmap_data
    except Exception as e:
        logger.exception(f"Failed to generate mindmap for course {course_id}: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to generate course mind map.")


@router.post("/{course_id}/regenerate", response_model=MindmapResponse)
@limiter.limit(lambda: settings.LLM_RATE_LIMIT)
async def regenerate_course_mindmap(
    request: Request,
    course_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Force regenerates and updates course mind map.
    """
    res = await db.execute(select(Course).where(Course.id == course_id, Course.user_id == current_user.id))
    course = res.scalars().first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Course not found or access denied.")

    try:
        mindmap_data = await generate_mindmap(course_id, db)
        course.mindmap_data = mindmap_data
        await db.commit()
        return mindmap_data
    except Exception as e:
        logger.exception(f"Failed to regenerate mindmap for course {course_id}: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to regenerate course mind map.")
