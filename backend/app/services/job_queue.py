"""
Background Job Queue & Real-Time Event Bus.

Manages asynchronous course generation jobs, status/progress tracking, cancellation,
and WebSocket event broadcasting for incremental chapter streaming.
"""
import uuid
import asyncio
import time
import logging
from enum import Enum
from typing import Dict, Any, Optional, List, Set

logger = logging.getLogger(__name__)


class JobStatus(str, Enum):
    QUEUED = "queued"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class Job:
    def __init__(self, job_id: str, document_id: str, user_id: str):
        self.job_id = job_id
        self.document_id = document_id
        self.user_id = user_id
        self.status = JobStatus.QUEUED
        self.progress = 0  # 0 to 100
        self.step = "Job initialized"
        self.current_chapter = 0
        self.total_chapters = 0
        self.result: Optional[Dict[str, Any]] = None
        self.error: Optional[str] = None
        self.created_at = time.time()
        self.started_at: Optional[float] = None
        self.completed_at: Optional[float] = None
        self.cancel_requested = False
        self._subscribers: Set[asyncio.Queue] = set()

    def to_dict(self) -> Dict[str, Any]:
        return {
            "job_id": self.job_id,
            "document_id": self.document_id,
            "user_id": self.user_id,
            "status": self.status.value,
            "progress": self.progress,
            "step": self.step,
            "current_chapter": self.current_chapter,
            "total_chapters": self.total_chapters,
            "result": self.result,
            "error": self.error,
            "created_at": self.created_at,
            "started_at": self.started_at,
            "completed_at": self.completed_at,
            "duration_seconds": (
                round((self.completed_at or time.time()) - self.started_at, 2)
                if self.started_at
                else 0
            ),
        }

    def subscribe(self) -> asyncio.Queue:
        q = asyncio.Queue()
        self._subscribers.add(q)
        return q

    def unsubscribe(self, q: asyncio.Queue):
        self._subscribers.discard(q)

    async def broadcast(self, event_type: str, payload: Dict[str, Any]):
        data = {"event": event_type, "job_id": self.job_id, "timestamp": time.time(), **payload}
        for q in list(self._subscribers):
            try:
                await q.put(data)
            except Exception:
                pass


class JobManager:
    def __init__(self):
        self._jobs: Dict[str, Job] = {}
        self._lock = asyncio.Lock()

    async def create_job(self, document_id: str, user_id: str) -> Job:
        job_id = str(uuid.uuid4())
        job = Job(job_id, document_id, user_id)
        async with self._lock:
            self._jobs[job_id] = job
        logger.info(f"JobManager: Created job '{job_id}' for doc '{document_id}'")
        return job

    async def get_job(self, job_id: str) -> Optional[Job]:
        async with self._lock:
            return self._jobs.get(job_id)

    async def cancel_job(self, job_id: str) -> bool:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job and job.status in (JobStatus.QUEUED, JobStatus.PROCESSING):
                job.cancel_requested = True
                job.status = JobStatus.CANCELLED
                job.step = "Cancelled by user"
                job.completed_at = time.time()
                await job.broadcast("status_change", {"status": "cancelled"})
                logger.info(f"JobManager: Cancelled job '{job_id}'")
                return True
        return False

    async def update_progress(
        self,
        job_id: str,
        status: Optional[JobStatus] = None,
        progress: Optional[int] = None,
        step: Optional[str] = None,
        current_chapter: Optional[int] = None,
        total_chapters: Optional[int] = None,
        chapter_data: Optional[Dict[str, Any]] = None,
    ):
        job = await self.get_job(job_id)
        if not job:
            return

        if status:
            job.status = status
            if status == JobStatus.PROCESSING and not job.started_at:
                job.started_at = time.time()
            elif status in (JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.CANCELLED):
                job.completed_at = time.time()

        if progress is not None:
            job.progress = min(100, max(0, progress))
        if step:
            job.step = step
        if current_chapter is not None:
            job.current_chapter = current_chapter
        if total_chapters is not None:
            job.total_chapters = total_chapters

        payload = {
            "status": job.status.value,
            "progress": job.progress,
            "step": job.step,
            "current_chapter": job.current_chapter,
            "total_chapters": job.total_chapters,
        }
        if chapter_data:
            payload["chapter"] = chapter_data

        await job.broadcast("progress_update", payload)

    async def complete_job(self, job_id: str, result: Dict[str, Any]):
        job = await self.get_job(job_id)
        if not job:
            return
        job.status = JobStatus.COMPLETED
        job.progress = 100
        job.step = "Course generation complete"
        job.result = result
        job.completed_at = time.time()
        await job.broadcast("completed", {"result": result})

    async def fail_job(self, job_id: str, error_msg: str):
        job = await self.get_job(job_id)
        if not job:
            return
        job.status = JobStatus.FAILED
        job.step = f"Failed: {error_msg}"
        job.error = error_msg
        job.completed_at = time.time()
        await job.broadcast("failed", {"error": error_msg})

    def list_active_jobs_count(self) -> int:
        return sum(1 for j in self._jobs.values() if j.status == JobStatus.PROCESSING)

    def list_queued_jobs_count(self) -> int:
        return sum(1 for j in self._jobs.values() if j.status == JobStatus.QUEUED)


job_manager = JobManager()
