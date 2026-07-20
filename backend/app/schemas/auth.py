from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional

class UserSignupRequest(BaseModel):
    name: Optional[str] = "User"
    email: EmailStr
    password: str

class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str = "User"
    is_active: bool = True

    model_config = ConfigDict(from_attributes=True)

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
