from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict

class LessonProgressUpdate(BaseModel):
    completed: bool = True
    time_spent_seconds: int = 0

class LessonProgressResponse(BaseModel):
    id: str
    user_id: str
    lesson_id: str
    completed: bool
    time_spent_seconds: int
    completed_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class LessonProgressSummary(BaseModel):
    lesson_id: str
    completed: bool
    time_spent_seconds: int

class ChapterProgressSummary(BaseModel):
    chapter_id: str
    total_lessons: int
    completed_lessons: int
    lessons: List[LessonProgressSummary] = []

class CourseProgressResponse(BaseModel):
    total_lessons: int
    completed_lessons: int
    completion_percentage: float
    chapters: List[ChapterProgressSummary] = []
