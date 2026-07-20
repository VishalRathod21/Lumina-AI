import hashlib
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict

def generate_thumbnail_color(title: str) -> str:
    """
    Generates a deterministic pleasant hex color derived by hashing the course title.
    """
    hash_object = hashlib.md5(title.encode('utf-8'))
    hex_hash = hash_object.hexdigest()
    # Pick 6 chars and ensure nice vibrancy by adjusting
    color_hex = hex_hash[:6]
    return f"#{color_hex}"

class DashboardCourseCard(BaseModel):
    course_id: str
    title: str
    description: str
    difficulty_level: str
    thumbnail_color: str
    completion_percentage: float
    total_lessons: int
    quiz_average_score: Optional[float] = None
    last_accessed: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class DashboardStats(BaseModel):
    total_courses: int
    total_lessons_completed: int
    total_time_spent_hours: float
    average_quiz_score: Optional[float] = None
    current_streak_days: int

    model_config = ConfigDict(from_attributes=True)

class DashboardResponse(BaseModel):
    stats: DashboardStats
    recent_courses: List[DashboardCourseCard] = []
    all_courses: List[DashboardCourseCard] = []

    model_config = ConfigDict(from_attributes=True)
