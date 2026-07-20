from typing import List, Optional
from pydantic import BaseModel

class MindmapRoot(BaseModel):
    id: str = "root"
    label: str

class MindmapNode(BaseModel):
    id: str
    label: str
    parent_id: str
    level: int  # 1=chapter, 2=lesson
    description: Optional[str] = ""

class MindmapCrossLink(BaseModel):
    from_id: str
    to_id: str
    relationship: str

class MindmapResponse(BaseModel):
    root: MindmapRoot
    nodes: List[MindmapNode]
    cross_links: List[MindmapCrossLink] = []
