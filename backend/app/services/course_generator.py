import uuid
import logging
from typing import Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.models.document import Document
from app.models.course import Course, Chapter, Lesson
from app.agents.graph import run_course_generation_graph
from app.services.deduplicator import request_deduplicator
from app.services.job_queue import job_manager, JobStatus
from app.services.llm_client import LLMGenerationError

logger = logging.getLogger(__name__)


async def generate_full_course(document_id: str, db: AsyncSession, user_id: str, job_id: Optional[str] = None) -> Course:
    """
    Orchestrates full course generation with Request Deduplication, Job Progress Updates,
    and incremental Chapter streaming.
    """
    dedup_key = f"{user_id}:{document_id}"

    async def _execute():
        # 1. Fetch document
        result = await db.execute(
            select(Document).where(Document.id == document_id, Document.user_id == user_id)
        )
        document = result.scalars().first()

        if not document:
            raise ValueError(f"Document with ID {document_id} not found or access denied.")

        if document.status != "ready":
            raise ValueError(f"Document status is '{document.status}'. Document must be 'ready' before generating a course.")

        doc_text = document.extracted_text or ""

        if job_id:
            await job_manager.update_progress(job_id, status=JobStatus.PROCESSING, progress=10, step="Document loaded & planning outline")

        async def _on_progress(step: str, progress: int, curr_ch: int, total_ch: int, ch_data: Optional[dict]):
            if job_id:
                await job_manager.update_progress(
                    job_id,
                    progress=progress,
                    step=step,
                    current_chapter=curr_ch,
                    total_chapters=total_ch,
                    chapter_data=ch_data,
                )

        # 2. Run LangGraph Multi-Agent Pipeline
        logger.info(f"Triggering LangGraph multi-agent course generation pipeline for document {document_id}")
        final_state = await run_course_generation_graph(doc_text, document.filename, progress_callback=_on_progress)

        outline = final_state.get("outline", {}) or {}
        chapters_content = final_state.get("chapters_content", {})

        if job_id:
            await job_manager.update_progress(job_id, progress=85, step="Saving course structure to database")

        # 3. Create Course record in DB
        course = Course(
            id=str(uuid.uuid4()),
            user_id=user_id,
            document_id=document_id,
            title=outline.get("title", "Untitled Course"),
            description=outline.get("description", "No description provided."),
            estimated_time_hours=float(outline.get("estimated_time_hours", 1.0)),
            difficulty_level=outline.get("difficulty_level", "beginner"),
            learning_objectives=outline.get("learning_objectives", []),
            prerequisites=outline.get("prerequisites", [])
        )
        db.add(course)
        await db.flush()

        # 4. Map and save Chapters and Lessons
        chapters_data = outline.get("chapters", [])

        for c_idx, c_outline in enumerate(chapters_data):
            chapter = Chapter(
                id=str(uuid.uuid4()),
                course_id=course.id,
                title=c_outline.get("title", f"Chapter {c_idx + 1}"),
                summary=c_outline.get("summary", ""),
                order_index=c_idx
            )
            db.add(chapter)
            await db.flush()

            c_content = chapters_content.get(c_idx, {})
            lessons_list = c_content.get("lessons", [])

            for l_res in lessons_list:
                lesson = Lesson(
                    id=str(uuid.uuid4()),
                    chapter_id=chapter.id,
                    title=l_res.get("title", "Untitled Lesson"),
                    content=l_res.get("content", ""),
                    key_takeaways=l_res.get("key_takeaways", []),
                    examples=l_res.get("examples", []),
                    summary=l_res.get("summary", ""),
                    order_index=l_res.get("order_index", 0)
                )
                db.add(lesson)

        await db.commit()

        # 5. Query full course with relationships loaded
        course_result = await db.execute(
            select(Course)
            .where(Course.id == course.id)
            .options(selectinload(Course.chapters).selectinload(Chapter.lessons))
        )
        full_course = course_result.scalars().first()

        if job_id:
            await job_manager.complete_job(job_id, {"course_id": full_course.id, "title": full_course.title})

        return full_course

    return await request_deduplicator.execute_coalesced(dedup_key, _execute)
