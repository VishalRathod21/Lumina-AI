from datetime import datetime
from typing import List, Optional, Dict
from pydantic import BaseModel, ConfigDict

class QuizQuestionItem(BaseModel):
    id: str
    type: str = "mcq"
    question: str
    options: List[str]

    model_config = ConfigDict(from_attributes=True)

class QuizGenerateResponse(BaseModel):
    attempt_id: str
    chapter_id: str
    questions: List[QuizQuestionItem]

    model_config = ConfigDict(from_attributes=True)

class QuizSubmitRequest(BaseModel):
    attempt_id: str
    answers: Dict[str, str]

class QuizResultItem(BaseModel):
    question_id: str
    question: str
    submitted_answer: str
    correct_answer: str
    is_correct: bool
    explanation: str

class QuizSubmitResponse(BaseModel):
    score: float
    total: int
    results: List[QuizResultItem]

class QuizAttemptItem(BaseModel):
    id: str
    score: float
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
