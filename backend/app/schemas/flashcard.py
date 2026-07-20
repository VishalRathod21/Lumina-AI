from typing import Optional
from pydantic import BaseModel

class FlashcardResponse(BaseModel):
    id: str
    front: str
    back: str
    difficulty: Optional[str] = "medium"

    class Config:
        from_attributes = True
