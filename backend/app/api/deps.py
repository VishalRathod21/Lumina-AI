from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from jose import jwt, JWTError

from app.core.config import settings
from app.core.database import get_db
from app.models.user import User

security = HTTPBearer(auto_error=True)


async def get_user_from_token(token: str, db: AsyncSession) -> Optional[User]:
    """
    Decodes the JWT token and loads the authenticated active user.
    """
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        user_id: Optional[str] = payload.get("sub")
        if not user_id:
            return None
        result = await db.execute(select(User).where(User.id == user_id, User.is_active == True))
        return result.scalars().first()
    except JWTError:
        return None


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Decodes the JWT token from HTTPBearer credentials and loads the current user.
    Strictly raises HTTP 401 Unauthorized if unauthenticated.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not credentials or not credentials.credentials:
        raise credentials_exception

    user = await get_user_from_token(credentials.credentials, db)
    if not user:
        raise credentials_exception
    return user
