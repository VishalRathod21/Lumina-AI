from app.schemas.document import DocumentResponse, DocumentUploadResponse
from app.schemas.course import LessonResponse, ChapterResponse, CourseResponse, CourseListItem
from app.schemas.chat import ChatMessageRequest, ChatMessageResponse, ChatHistoryResponse
from app.schemas.dashboard import DashboardResponse, DashboardStats, DashboardCourseCard
from app.schemas.search import SearchResultItem, SearchResponse

__all__ = [
    "DocumentResponse",
    "DocumentUploadResponse",
    "LessonResponse",
    "ChapterResponse",
    "CourseResponse",
    "CourseListItem",
    "ChatMessageRequest",
    "ChatMessageResponse",
    "ChatHistoryResponse",
    "DashboardResponse",
    "DashboardStats",
    "DashboardCourseCard",
    "SearchResultItem",
    "SearchResponse",
]
