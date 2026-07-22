import asyncio
import logging
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.api.deps import get_current_user, get_user_from_token
from app.core.database import get_db
from app.models.user import User
from app.models.document import Document
from app.services.job_queue import job_manager, JobStatus
from app.services.course_generator import generate_full_course, LLMGenerationError

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/enqueue/{document_id}", status_code=status.HTTP_202_ACCEPTED)
async def enqueue_course_generation(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
) -> Dict[str, Any]:
    """
    Enqueues course generation as an asynchronous background job.
    Returns immediately with job_id and status: "queued".
    """
    # Fetch document and validate owner and readiness
    doc_result = await db.execute(
        select(Document).where(Document.id == document_id, Document.user_id == current_user.id)
    )
    document = doc_result.scalars().first()

    if not document:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found.")

    if document.status != "ready":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Document is not ready (status: {document.status}).")

    job = await job_manager.create_job(document_id, current_user.id)

    # Dispatch background task
    async def _runner():
        try:
            await generate_full_course(document_id, db, current_user.id, job_id=job.job_id)
        except Exception as err:
            logger.error(f"Background Job '{job.job_id}' failed: {err}")
            await job_manager.fail_job(job.job_id, str(err))

    asyncio.create_task(_runner())

    return {
        "job_id": job.job_id,
        "status": job.status.value,
        "step": job.step,
        "progress": job.progress,
    }


@router.get("/{job_id}")
async def get_job_status(job_id: str, current_user: User = Depends(get_current_user)) -> Dict[str, Any]:
    job = await job_manager.get_job(job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    return job.to_dict()


@router.get("/{job_id}/progress")
async def get_job_progress(job_id: str, current_user: User = Depends(get_current_user)) -> Dict[str, Any]:
    job = await job_manager.get_job(job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")
    return {
        "job_id": job.job_id,
        "status": job.status.value,
        "progress": job.progress,
        "step": job.step,
        "current_chapter": job.current_chapter,
        "total_chapters": job.total_chapters,
    }


@router.get("/{job_id}/result")
async def get_job_result(job_id: str, current_user: User = Depends(get_current_user)) -> Dict[str, Any]:
    job = await job_manager.get_job(job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    if job.status != JobStatus.COMPLETED:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Job is not completed (current status: {job.status.value}).")

    return {"job_id": job.job_id, "result": job.result}


@router.post("/{job_id}/cancel")
async def cancel_job(job_id: str, current_user: User = Depends(get_current_user)) -> Dict[str, Any]:
    job = await job_manager.get_job(job_id)
    if not job or job.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found.")

    cancelled = await job_manager.cancel_job(job_id)
    return {"job_id": job_id, "cancelled": cancelled}


@router.websocket("/ws/{job_id}")
async def websocket_job_progress(
    websocket: WebSocket,
    job_id: str,
    token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    # 1. Validate JWT token from query parameter
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Missing token")
        return

    current_user = await get_user_from_token(token, db)
    if not current_user:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Unauthorized")
        return

    # 2. Verify Job existence & user ownership
    job = await job_manager.get_job(job_id)
    if not job or job.user_id != current_user.id:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Job not found or access denied")
        return

    await websocket.accept()
    queue = job.subscribe()
    try:
        # Send initial state
        await websocket.send_json({"event": "initial_state", "data": job.to_dict()})
        while True:
            data = await queue.get()
            await websocket.send_json(data)
            if data.get("event") in ("completed", "failed", "cancelled"):
                break
    except WebSocketDisconnect:
        logger.info(f"WebSocket client disconnected from job '{job_id}'")
    finally:
        job.unsubscribe(queue)
