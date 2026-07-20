from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict

class DocumentResponse(BaseModel):
    id: str
    filename: str
    page_count: Optional[int] = 0
    status: str
    created_at: datetime
    extracted_text: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class DocumentUploadResponse(BaseModel):
    id: str
    filename: str
    status: str
    message: str
