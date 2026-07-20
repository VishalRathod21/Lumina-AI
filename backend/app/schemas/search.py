from typing import List, Optional
from pydantic import BaseModel, ConfigDict

class SearchResultItem(BaseModel):
    type: str  # "chapter" | "lesson"
    course_id: str
    course_title: str
    chapter_id: str
    chapter_title: str
    lesson_id: Optional[str] = None
    lesson_title: Optional[str] = None
    snippet: str
    relevance_score: float

    model_config = ConfigDict(from_attributes=True)

class SearchResponse(BaseModel):
    query: str
    results: List[SearchResultItem] = []

    model_config = ConfigDict(from_attributes=True)
