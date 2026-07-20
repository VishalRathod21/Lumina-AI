from app.api.documents import router as documents_router
from app.api.courses import router as courses_router
from app.api.chat import router as chat_router
from app.api.dashboard import router as dashboard_router
from app.api.search import router as search_router

__all__ = [
    "documents_router",
    "courses_router",
    "chat_router",
    "dashboard_router",
    "search_router",
]
