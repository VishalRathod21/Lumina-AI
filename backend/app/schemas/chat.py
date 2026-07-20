from datetime import datetime
from typing import List
from pydantic import BaseModel, ConfigDict

class ChatMessageRequest(BaseModel):
    message: str

class ChatMessageResponse(BaseModel):
    role: str
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ChatHistoryResponse(BaseModel):
    messages: List[ChatMessageResponse] = []

    model_config = ConfigDict(from_attributes=True)
