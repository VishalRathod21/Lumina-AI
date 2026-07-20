from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.auth import router as auth_router
from app.api.documents import router as documents_router
from app.api.courses import router as courses_router
from app.api.chat import router as chat_router
from app.api.dashboard import router as dashboard_router
from app.api.search import router as search_router
from app.api.progress import router as progress_router
from app.api.quiz import router as quiz_router
from app.api.flashcards import router as flashcards_router
from app.api.mindmap import router as mindmap_router
from app.core.database import engine
from app.models.base import Base

from sqlalchemy import inspect, text

def sync_schema(sync_conn):
    Base.metadata.create_all(sync_conn)
    inspector = inspect(sync_conn)
    for table_name, table in Base.metadata.tables.items():
        if inspector.has_table(table_name):
            existing_cols = {col["name"] for col in inspector.get_columns(table_name)}
            for col in table.columns:
                if col.name not in existing_cols:
                    col_type = col.type.compile(sync_conn.dialect)
                    sync_conn.execute(text(f'ALTER TABLE "{table_name}" ADD COLUMN "{col.name}" {col_type}'))

@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(sync_schema)
    yield

app = FastAPI(
    title="Lumina AI API",
    description="Backend API for Lumina AI platform",
    version="2.0.0",
    lifespan=lifespan
)

# Broad CORS configuration for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.api.jobs import router as jobs_router
from app.services.job_queue import job_manager

# Register routers
app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(documents_router, prefix="/documents", tags=["documents"])
app.include_router(courses_router, prefix="/courses", tags=["courses"])
app.include_router(jobs_router, prefix="/jobs", tags=["jobs"])
app.include_router(chat_router, prefix="/chat", tags=["chat"])
app.include_router(dashboard_router, prefix="/dashboard", tags=["dashboard"])
app.include_router(search_router, prefix="/search", tags=["search"])
app.include_router(progress_router, prefix="/progress", tags=["progress"])
app.include_router(quiz_router, prefix="/quiz", tags=["quiz"])
app.include_router(flashcards_router, prefix="/flashcards", tags=["flashcards"])
app.include_router(mindmap_router, prefix="/mindmap", tags=["mindmap"])

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.get("/admin/llm-status")
async def get_llm_status():
    from app.services.llm_router import rate_limit_tracker, LLMProvider
    return {
        "gemini": rate_limit_tracker.get_status(LLMProvider.GEMINI),
        "groq": rate_limit_tracker.get_status(LLMProvider.GROQ),
    }

@app.get("/admin/llm-metrics")
async def get_llm_metrics():
    """Full LLM diagnostics: provider health, cache ratio, token usage, latency, retries, active jobs."""
    from app.services.llm_router import rate_limit_tracker, llm_metrics, LLMProvider
    metrics = llm_metrics.get_summary()
    metrics["provider_health"] = {
        "gemini": rate_limit_tracker.get_status(LLMProvider.GEMINI),
        "groq": rate_limit_tracker.get_status(LLMProvider.GROQ),
    }
    metrics["jobs"] = {
        "active_jobs": job_manager.list_active_jobs_count(),
        "queued_jobs": job_manager.list_queued_jobs_count(),
    }
    return metrics
