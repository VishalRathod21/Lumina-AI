import pytest
import uuid
from httpx import AsyncClient
from app.models.document import Document
from app.models.course import Course, Chapter, Lesson

@pytest.mark.asyncio
async def test_lesson_and_course_progress(auth_client: AsyncClient, db_session, test_user):
    doc_id = str(uuid.uuid4())
    course_id = str(uuid.uuid4())
    chapter_id = str(uuid.uuid4())
    lesson1_id = str(uuid.uuid4())
    lesson2_id = str(uuid.uuid4())

    doc = Document(
        id=doc_id,
        user_id=test_user.id,
        filename="test.pdf",
        file_path="/uploads/test.pdf",
        status="ready"
    )
    db_session.add(doc)

    course = Course(
        id=course_id,
        user_id=test_user.id,
        document_id=doc_id,
        title="Progress Test Course",
        description="Testing lesson completion tracking",
        estimated_time_hours=2.0,
        difficulty_level="intermediate"
    )
    db_session.add(course)

    chapter = Chapter(
        id=chapter_id,
        course_id=course_id,
        title="Chapter 1",
        summary="Summary",
        order_index=0
    )
    db_session.add(chapter)

    l1 = Lesson(id=lesson1_id, chapter_id=chapter_id, title="Lesson 1", content="Text 1", summary="Summary 1", order_index=0)
    l2 = Lesson(id=lesson2_id, chapter_id=chapter_id, title="Lesson 2", content="Text 2", summary="Summary 2", order_index=1)
    db_session.add_all([l1, l2])
    await db_session.commit()

    # Mark lesson 1 complete
    post_res = await auth_client.post(
        f"/progress/lesson/{lesson1_id}",
        json={"completed": True, "time_spent_seconds": 120}
    )
    assert post_res.status_code == 200
    assert post_res.json()["completed"] is True

    # Get course progress
    prog_res = await auth_client.get(f"/progress/course/{course_id}")
    assert prog_res.status_code == 200
    prog_data = prog_res.json()
    assert prog_data["total_lessons"] == 2
    assert prog_data["completed_lessons"] == 1
    assert prog_data["completion_percentage"] == 50.0
