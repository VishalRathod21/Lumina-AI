"""
Prompt Registry & Versioning system.

Enforces versioning, SHA256 prompt hashing, purpose tracking, and cache invalidation
whenever a prompt template changes.
"""
import hashlib
import re
from typing import Dict, Any
from app.core.config import settings

class PromptTemplate:
    def __init__(self, template_id: str, version: str, purpose: str, system_template: str, user_template: str):
        self.template_id = template_id
        self.version = version
        self.purpose = purpose
        self.system_template = system_template
        self.user_template = user_template
        self.hash = self._compute_hash()

    def _compute_hash(self) -> str:
        raw = f"{self.template_id}:{self.version}:{self.system_template}:{self.user_template}"
        return hashlib.sha256(raw.encode()).hexdigest()[:16]

    def format(self, **kwargs) -> tuple[str, str, str]:
        """Returns (system_prompt, user_prompt, prompt_version_hash)."""
        sys_str = self.system_template.format(**kwargs) if self.system_template else ""
        user_str = self.user_template.format(**kwargs)
        return sys_str, user_str, self.hash


# ---------------------------------------------------------------------------
# Prompt Registry
# ---------------------------------------------------------------------------

PROMPTS = {
    "outline": PromptTemplate(
        template_id="outline_gen",
        version=settings.PROMPT_VERSION,
        purpose="Generate initial course chapter outline",
        system_template="Expert instructional designer. Return ONLY valid JSON. No markdown. No code fences.",
        user_template="""Create a {doc_complexity} course outline with EXACTLY {target_chapter_count} chapters from this document.
Document: {filename} ({word_count} words)
Content: {snippet}

Return JSON:
{{"title":"string","description":"string","estimated_time_hours":number,"difficulty_level":"beginner|intermediate|advanced","learning_objectives":["string"],"prerequisites":["string"],"chapters":[{{"title":"string","summary":"string","lesson_titles":["string"]}}]}}

EXACTLY {target_chapter_count} chapters. 2-3 lessons per chapter."""
    ),

    "chapter_lessons": PromptTemplate(
        template_id="chapter_lessons_gen",
        version=settings.PROMPT_VERSION,
        purpose="Generate all lessons for a single chapter in one call",
        system_template="Expert educator. Generate comprehensive, highly detailed lessons for this chapter as a single JSON object with a 'lessons' array. Return ONLY valid JSON.",
        user_template="""Course: {course_title}
Chapter: {chapter_title}
Summary: {chapter_summary}
Lessons to generate: [{lesson_titles_str}]
{prev_summary_block}
{feedback_block}
Reference Material: {relevant_text}

Return JSON:
{{"lessons":[{{"title":"string","content":"1200-2000 word comprehensive markdown lesson with # Header, ## Overview, 2-4 named subsections with ### Worked Example or ### Case Study, and ## Summary","key_takeaways":["string"],"examples":["string"],"summary":"2-3 sentence summary"}}]}}

REQUIREMENTS FOR EACH LESSON:
1. Write AT LEAST 1200-2000 words of thorough, highly detailed instructional content per lesson.
2. Structure content with markdown headings:
   - # [Lesson Title]
   - ## Overview & Learning Objectives
   - ## 2-4 Named Subsections detailing core concepts, mechanics, and deep technical explanation
   - At least one ### Worked Example or ### Case Study per subsection
   - ## Summary & Key Insights
3. Use the Reference Material extensively to ground every concept in accurate facts.

Generate exactly {lesson_count} lessons in order."""
    ),

    "quiz": PromptTemplate(
        template_id="quiz_gen",
        version=settings.PROMPT_VERSION,
        purpose="Generate content-grounded chapter quiz questions",
        system_template="Educational assessment creator. Generate quiz questions strictly grounded in the provided lesson text. Return ONLY valid JSON.",
        user_template="""Chapter: {chapter_title}
Lesson Content:
{lesson_contents}

Generate a chapter quiz with 5-8 questions based STRICTLY on the facts, examples, and concepts in the lesson content above.
Include a mix of multiple choice (mcq), true/false (true_false), and short answer (short_answer) questions.

Return JSON:
{{"questions":[{{"id":"q1","type":"mcq|true_false|short_answer","question":"string","options":["string"],"correct_answer":"string","explanation":"string"}}]}}"""
    ),

    "quiz_eval": PromptTemplate(
        template_id="quiz_eval_gen",
        version=settings.PROMPT_VERSION,
        purpose="Evaluate short-answer response conceptual correctness",
        system_template="Fair and accurate educational evaluator. Evaluate the student's answer against the reference correct answer. Return ONLY valid JSON.",
        user_template="""Question: {question}
Reference Correct Answer: {correct_answer}
Student Answer: {submitted_answer}

Determine if the student's answer is conceptually correct based on the reference answer.
Return JSON:
{{"is_correct": true|false, "explanation": "Short 1-2 sentence explanation"}}"""
    ),

    "flashcards": PromptTemplate(
        template_id="flashcards_gen",
        version=settings.PROMPT_VERSION,
        purpose="Generate study flashcards from chapter summary",
        system_template="Flashcard creator. Return ONLY valid JSON. No markdown.",
        user_template="""Chapter: {chapter_title}
Lessons: {lessons_ctx}
Generate {count} flashcards as JSON:
{{"flashcards":[{{"front":"question","back":"answer","difficulty":"easy|medium|hard"}}]}}"""
    ),

    "mindmap": PromptTemplate(
        template_id="mindmap_gen",
        version=settings.PROMPT_VERSION,
        purpose="Generate course mindmap hierarchy",
        system_template="Mind map generator. Return ONLY valid JSON. No markdown.",
        user_template="""Course: {course_title}
Structure:
{outline_str}

Return JSON:
{{"root":{{"id":"root","label":"{course_title}"}},"nodes":[{{"id":"string","label":"string","parent_id":"string","level":1,"description":"string"}}],"cross_links":[{{"from_id":"string","to_id":"string","relationship":"string"}}]}}"""
    ),

    "chat_query_rewrite": PromptTemplate(
        template_id="chat_query_rewrite",
        version=settings.PROMPT_VERSION,
        purpose="Rewrite chat follow-up query with conversation context",
        system_template="Rewrite the follow-up into a standalone search query. Return ONLY JSON: {{\"rewritten_query\":\"string\"}}",
        user_template="""History:
{history_str}

Follow-up: "{user_msg}\""""
    ),

    "chat_generate": PromptTemplate(
        template_id="chat_generate",
        version=settings.PROMPT_VERSION,
        purpose="Generate final RAG chat response",
        system_template="{system_instruction}",
        user_template="{user_prompt_content}"
    )
}
