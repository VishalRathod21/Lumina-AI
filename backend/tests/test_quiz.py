import pytest
import uuid
from httpx import AsyncClient
from app.models.document import Document
from app.models.course import Course, Chapter

@pytest.mark.asyncio
async def test_quiz_generate_and_submit(auth_client: AsyncClient, db_session, test_user):
    doc_id = str(uuid.uuid4())
    course_id = str(uuid.uuid4())
    chapter_id = str(uuid.uuid4())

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
        title="Test Course",
        description="Course Description",
        estimated_time_hours=1.0,
        difficulty_level="beginner"
    )
    db_session.add(course)

    chapter = Chapter(
        id=chapter_id,
        course_id=course_id,
        title="Test Chapter",
        summary="Chapter Summary",
        order_index=0
    )
    db_session.add(chapter)
    await db_session.commit()

    # Generate Quiz
    gen_res = await auth_client.post(f"/quiz/generate/{chapter_id}")
    assert gen_res.status_code == 200
    gen_data = gen_res.json()
    assert "attempt_id" in gen_data
    assert len(gen_data["questions"]) >= 3

    attempt_id = gen_data["attempt_id"]
    questions = gen_data["questions"]

    # Submit Quiz
    answers = {}
    for q in questions:
        if q["type"] == "mcq" and q["options"]:
            answers[q["id"]] = q["options"][0]
        elif q["type"] == "true_false":
            answers[q["id"]] = "True"
        else:
            answers[q["id"]] = "Understand fundamental principles and application"

    submit_payload = {
        "attempt_id": attempt_id,
        "answers": answers
    }
    sub_res = await auth_client.post("/quiz/submit", json=submit_payload)
    assert sub_res.status_code == 200
    sub_data = sub_res.json()
    assert sub_data["total"] == len(questions)
    assert len(sub_data["results"]) == len(questions)
