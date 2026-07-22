import asyncio
import logging
import sys
import os

# Set working directory to backend
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.agents.graph import run_course_generation_graph
from app.core.prompts import PROMPTS
from app.services.llm_router import call_llm, LLMProvider
from app.services.llm_client import safe_json_parse

logging.basicConfig(level=logging.INFO)

async def test_lesson_generation_and_quiz():
    sample_text = """
    Software Architecture and System Design Principles

    1. Introduction to System Architecture
    System architecture defines the high-level structure of software applications, establishing how components interact, communicate, and scale. Key considerations include modularity, loose coupling, high cohesion, and fault tolerance. In modern enterprise environments, microservices and event-driven architectures dominate due to their flexibility and independent deployability.

    2. Microservices Patterns and Resilience
    Microservices decompose applications into single-purpose, independently deployable services. Communication typically occurs asynchronously via message brokers (such as Apache Kafka or RabbitMQ) or synchronously via REST/gRPC. To maintain resilience, implementations employ circuit breakers, retry policies with exponential backoff, rate limiting, and distributed tracing.

    3. Database Decoupling and Data Consistency
    In microservices, each service manages its own database to ensure loose coupling. Maintaining cross-service consistency requires patterns like Saga (orchestration vs choreography) and Eventual Consistency rather than traditional two-phase commit (2PC) transactions. Data querying across domain boundaries often uses CQRS (Command Query Responsibility Segregation).

    4. Performance Optimization and Observability
    System performance relies heavily on effective caching strategies (Redis, Memcached), load balancing (round-robin, least connections), and database indexing. Observability requires structured logging, metric collection (Prometheus, Grafana), and tracing (Jaeger, OpenTelemetry) to diagnose latencies and system bottlenecks.
    """ * 10  # ~1500 words sample document

    print("\n=======================================================")
    print("STEP 1: Generating Test Course via Multi-Agent Graph...")
    print("=======================================================\n")

    state = await run_course_generation_graph(sample_text, "software_architecture.txt")

    outline = state.get("outline", {})
    chapters_content = state.get("chapters_content", {})

    print(f"Generated Course Title: {outline.get('title')}")
    print(f"Total Chapters: {len(chapters_content)}")

    first_ch_content = chapters_content.get(0, {})
    lessons = first_ch_content.get("lessons", [])

    print(f"\nChapter 1 Lesson Counts: {len(lessons)} lessons")
    first_lesson = None
    for idx, l in enumerate(lessons):
        content = l.get("content", "")
        w_count = len(content.split())
        print(f"  - Lesson {idx+1}: '{l.get('title')}' | Word Count: {w_count} words")
        if not first_lesson:
            first_lesson = l

    print("\n-------------------------------------------------------")
    print("Sample Snippet from Generated Lesson 1:")
    print("-------------------------------------------------------")
    if first_lesson:
        lines = first_lesson.get("content", "").split("\n")
        print("\n".join(lines[:25]) + "\n...")

    print("\n=======================================================")
    print("STEP 2: Generating Content-Grounded Quiz for Chapter 1...")
    print("=======================================================\n")

    lesson_contents = "\n\n".join([f"Lesson: {l.get('title')}\n{l.get('content')}" for l in lessons])
    sys_prompt, user_prompt, _ = PROMPTS["quiz"].format(
        chapter_title=outline.get("chapters", [{}])[0].get("title", "Software Architecture"),
        lesson_contents=lesson_contents[:8000]
    )

    try:
        raw_quiz = await call_llm(
            user_prompt,
            system_prompt=sys_prompt,
            preferred_provider=LLMProvider.GEMINI,
            json_mode=True,
            task="quiz"
        )
        quiz_json = safe_json_parse(raw_quiz)
        questions = quiz_json.get("questions", []) if isinstance(quiz_json, dict) else quiz_json
    except Exception as e:
        print(f"Quiz LLM call failed ({e}), using fallback logic test...")
        questions = [
            {
                "id": "q1",
                "type": "mcq",
                "question": "What primary pattern decomposes monolithic applications into independent services?",
                "options": ["Microservices Pattern", "Monolithic Monolith", "Hardware Virtualization", "Static Linking"],
                "correct_answer": "Microservices Pattern",
                "explanation": "Microservices decompose software into independent deployable units."
            }
        ]

    print(f"Generated Quiz Questions Count: {len(questions)}")
    for q in questions:
        print(f"\n[{q.get('type', 'mcq').upper()}] ID: {q.get('id')}")
        print(f"Question: {q.get('question')}")
        if q.get("options"):
            print(f"Options: {q.get('options')}")
        print(f"Correct Answer: {q.get('correct_answer')}")
        print(f"Explanation: {q.get('explanation')}")

if __name__ == "__main__":
    asyncio.run(test_lesson_generation_and_quiz())
