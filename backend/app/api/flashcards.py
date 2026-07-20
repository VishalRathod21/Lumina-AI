import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.models.flashcard import Flashcard
from app.schemas.flashcard import FlashcardResponse
from app.services.flashcard_generator import generate_flashcards

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/generate/{chapter_id}", response_model=List[FlashcardResponse])
async def generate_chapter_flashcards(
    chapter_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Idempotent flashcard generator endpoint:
    Returns existing flashcards if already present, otherwise generates new ones via LLM.
    """
    # 1. Check if flashcards already exist
    existing_res = await db.execute(
        select(Flashcard).where(Flashcard.chapter_id == chapter_id)
    )
    existing_cards = existing_res.scalars().all()
    if existing_cards:
        logger.info(f"Returning {len(existing_cards)} existing flashcards for chapter {chapter_id}")
        return existing_cards

    # 2. Generate new flashcards
    try:
        cards = await generate_flashcards(chapter_id, db, count=10)
        return cards
    except ValueError as val_err:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(val_err))
    except Exception as e:
        logger.error(f"Failed to generate flashcards for chapter {chapter_id}: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/{chapter_id}", response_model=List[FlashcardResponse])
async def get_chapter_flashcards(
    chapter_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieves existing flashcards for a given chapter.
    """
    res = await db.execute(
        select(Flashcard).where(Flashcard.chapter_id == chapter_id)
    )
    cards = res.scalars().all()
    return cards
