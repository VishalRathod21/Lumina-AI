from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict

class LessonResponse(BaseModel):
    id: str
    title: str
    order_index: int
    content: str
    key_takeaways: List[str] = []
    examples: List[str] = []
    summary: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class ChapterResponse(BaseModel):
    id: str
    title: str
    order_index: int
    summary: str
    lessons: List[LessonResponse] = []

    model_config = ConfigDict(from_attributes=True)

class CourseResponse(BaseModel):
    id: str
    document_id: Optional[str] = None
    title: str
    description: str
    estimated_time_hours: float
    difficulty_level: str
    learning_objectives: List[str] = []
    prerequisites: List[str] = []
    chapters: List[ChapterResponse] = []
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class CourseListItem(BaseModel):
    id: str
    title: str
    description: str
    difficulty_level: str
    chapter_count: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
