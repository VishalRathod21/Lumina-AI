from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from jose import jwt, JWTError

from app.core.config import settings
from app.core.database import get_db
from app.models.user import User

security = HTTPBearer(auto_error=False)

async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Decodes the JWT token from HTTPBearer credentials and loads current user.
    Falls back to or creates a default user for development/testing if unauthenticated.
    """
    if credentials and credentials.credentials:
        token = credentials.credentials
        try:
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
            user_id: Optional[str] = payload.get("sub")
            if user_id:
                result = await db.execute(select(User).where(User.id == user_id))
                user = result.scalars().first()
                if user:
                    return user
        except JWTError:
            pass

    # Default fallback user for dev/testing environment
    result = await db.execute(select(User).where(User.email == "user@example.com"))
    user = result.scalars().first()
    if not user:
        user = User(
            id="00000000-0000-0000-0000-000000000001",
            email="user@example.com",
            hashed_password="hashed_dev_password",
            is_active=True
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)
    return user
