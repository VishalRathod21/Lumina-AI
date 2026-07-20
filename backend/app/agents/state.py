from typing import TypedDict, Optional, Dict, List, Any

class CourseGenState(TypedDict):
    document_text: str
    filename: str
    doc_complexity: str  # "simple" | "moderate" | "complex"
    target_chapter_count: int
    outline: Optional[Dict[str, Any]]
    chapters_content: Dict[int, Dict[str, Any]]
    # Structure for chapters_content:
    # {chapter_index: {"lessons": [...], "review_status": str, "review_feedback": Optional[str], "revision_count": int}}
    current_chapter_index: int
    errors: List[str]
