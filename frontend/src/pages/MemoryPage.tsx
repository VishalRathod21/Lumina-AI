import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain, ChevronRight, ChevronLeft, BookOpen,
  Award, RotateCcw, Plus, Minus
} from 'lucide-react'
import { getDashboard } from '../api/dashboard'
import { generateQuiz, submitQuiz } from '../api/quiz'
import { getCourse } from '../api/courses'
import type { DashboardCourseCard, QuizGenerateResponse, QuizSubmitResponse } from '../types'

type Mode = 'select' | 'quiz' | 'results'

export default function MemoryPage() {
  const [courses, setCourses]   = useState<DashboardCourseCard[]>([])
  const [mode, setMode]         = useState<Mode>('select')
  const [quiz, setQuiz]         = useState<QuizGenerateResponse | null>(null)
  const [results, setResults]   = useState<QuizSubmitResponse | null>(null)
  const [answers, setAnswers]   = useState<Record<string, string>>({})
  const [current, setCurrent]   = useState(0)
  const [loading, setLoading]   = useState(true)
  const [generating, setGenerating] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    getDashboard()
      .then(d => setCourses(d.all_courses))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  async function startQuiz(course: DashboardCourseCard) {
    setGenerating(true)
    try {
      const fullCourse = await getCourse(course.course_id)
      const chapterId = fullCourse.chapters?.[0]?.id
      if (!chapterId) throw new Error('No chapters')
      const q = await generateQuiz(chapterId)
      setQuiz(q)
      setAnswers({})
      setCurrent(0)
      setMode('quiz')
    } catch (err) {
      alert('Could not generate quiz. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  async function submitAnswers() {
    if (!quiz) return
    setSubmitting(true)
    try {
      const res = await submitQuiz(quiz.attempt_id, answers)
      setResults(res)
      setMode('results')
    } catch {
      alert('Could not submit quiz.')
    } finally {
      setSubmitting(false)
    }
  }

  function reset() {
    setMode('select')
    setQuiz(null)
    setResults(null)
    setAnswers({})
    setCurrent(0)
  }

  const question = quiz?.questions?.[current]
  const progress = quiz ? Math.round((Object.keys(answers).length / quiz.questions.length) * 100) : 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-[var(--text-primary)] space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-1"
      >
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-[var(--accent)]" />
          <span className="mono-label text-[11px] text-[var(--text-faint)]">ADAPTIVE RECALL ENGINE</span>
        </div>
        <h1 className="font-sans text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
          Memory Engine
        </h1>
        <p className="font-reading text-sm text-[var(--text-secondary)]">
          Targeted practice modules designed to identify and strengthen weak retention areas.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {/* ── Mode 1: Select Course ──────────────────────────── */}
        {mode === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <span className="mono-label text-[11px] text-[var(--text-faint)] block">
              CHOOSE A COURSE TO PRACTICE
            </span>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map(i => <div key={i} className="h-32 rounded-xl skeleton" />)}
              </div>
            ) : courses.length === 0 ? (
              <div className="bento-card p-12 text-center flex flex-col items-center justify-center space-y-4">
                <Brain className="w-10 h-10 text-[var(--text-faint)]" />
                <p className="font-reading text-sm text-[var(--text-secondary)]">
                  No courses available for memory practice yet.
                </p>
                <Link to="/workspace" className="btn-primary btn-primary-sm">
                  Upload Document
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {courses.map((c, i) => (
                  <motion.div
                    key={c.course_id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                  >
                    <button
                      onClick={() => startQuiz(c)}
                      disabled={generating}
                      className="bento-card w-full text-left p-5 flex flex-col justify-between space-y-4 transition-all hover:-translate-y-[1px] group cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-8 h-8 rounded-md bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-[var(--accent)]" />
                        </div>
                        <ChevronRight className="w-4 h-4 text-[var(--text-faint)] group-hover:text-[var(--text-primary)] transition-colors" />
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-sans text-sm font-bold text-[var(--text-primary)] truncate">
                          {c.title}
                        </h3>
                        <p className="font-mono text-[11px] text-[var(--text-faint)]">
                          {c.completion_percentage}% COMPLETE
                          {c.quiz_average_score !== null ? ` · ${c.quiz_average_score?.toFixed(0)}% AVG SCORE` : ''}
                        </p>
                      </div>
                    </button>
                  </motion.div>
                ))}
              </div>
            )}

            {generating && (
              <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50">
                <div className="bento-card p-8 flex flex-col items-center gap-4 bg-[var(--surface)] border border-[var(--border)]">
                  <div className="w-8 h-8 border-2 border-[var(--border)] border-t-[var(--accent)] rounded-full animate-spin" />
                  <p className="font-mono text-xs text-[var(--text-secondary)]">
                    SYNTHESIZNG ADAPTIVE RECALL MODULE...
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ── Mode 2: Active Quiz ───────────────────────────── */}
        {mode === 'quiz' && quiz && question && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="max-w-2xl mx-auto space-y-6"
          >
            {/* Header Counter & Progress */}
            <div className="space-y-2">
              <div className="flex justify-between items-center font-mono text-xs">
                <span className="text-[var(--text-primary)] font-semibold">
                  QUESTION {current + 1} / {quiz.questions.length}
                </span>
                <span className="text-[var(--text-faint)]">{progress}% ANSWERED</span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
                <motion.div
                  className="h-full bg-[var(--accent)] rounded-full"
                  animate={{ width: `${((current + 1) / quiz.questions.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="bento-card p-6 space-y-4 bg-[var(--surface)] border border-[var(--border)]">
              <span className="pill pill-accent text-[10px]">MULTIPLE CHOICE</span>
              <h2 className="font-sans text-lg font-semibold text-[var(--text-primary)] leading-snug">
                {question.question}
              </h2>
            </div>

            {/* MCQ Options */}
            <div className="space-y-2.5">
              {question.options.map((opt, oi) => {
                const selected = answers[question.id] === opt
                return (
                  <button
                    key={oi}
                    onClick={() => setAnswers(a => ({ ...a, [question.id]: opt }))}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-reading transition-all ${
                      selected
                        ? 'bg-[var(--accent-dim)] border-[var(--border-focus)] text-[var(--accent)] font-semibold'
                        : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="font-mono text-xs mr-3 text-[var(--text-faint)]">
                      [{String.fromCharCode(65 + oi)}]
                    </span>
                    {opt}
                  </button>
                )
              })}
            </div>

            {/* Footer Navigation Controls */}
            <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
              <button
                onClick={() => setCurrent(c => Math.max(0, c - 1))}
                disabled={current === 0}
                className="btn-outline btn-primary-sm gap-1 text-xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {current < quiz.questions.length - 1 ? (
                <button
                  onClick={() => setCurrent(c => c + 1)}
                  className="btn-primary btn-primary-sm gap-1 text-xs"
                >
                  <span>Next Question</span>
                  <ChevronRight className="w-4 h-4 text-black" />
                </button>
              ) : (
                <button
                  onClick={submitAnswers}
                  disabled={submitting || Object.keys(answers).length < quiz.questions.length}
                  className="btn-primary btn-primary-sm gap-2 text-xs"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  ) : (
                    <>
                      <Award className="w-4 h-4 text-black" />
                      <span>Submit Quiz</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* ── Mode 3: Results Reveal ────────────────────────── */}
        {mode === 'results' && results && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-2xl mx-auto space-y-6"
          >
            {/* Score Banner */}
            <div className="bento-card p-8 text-center space-y-3 bg-[var(--surface)] border border-[var(--border-strong)]">
              <span className="mono-label text-[11px] text-[var(--text-faint)]">RECALL EVALUATION SCORE</span>
              <div className="font-sans text-5xl font-extrabold text-[var(--accent)] tracking-tight">
                {Math.round((results.score / results.total) * 100)}%
              </div>
              <p className="font-mono text-xs text-[var(--text-secondary)]">
                {results.score} / {results.total} QUESTIONS CORRECT
              </p>
            </div>

            {/* Answers Breakdown */}
            <div className="space-y-3">
              {results.results.map((r, i) => (
                <div
                  key={i}
                  className={`bento-card p-4 space-y-2 border-l-2 ${
                    r.is_correct ? 'border-l-[var(--success)]' : 'border-l-[var(--error)]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">
                      {r.is_correct ? (
                        <Plus className="w-4 h-4 text-[var(--success)]" />
                      ) : (
                        <Minus className="w-4 h-4 text-[var(--error)]" />
                      )}
                    </div>
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="font-sans text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                        {r.question}
                      </p>
                      {!r.is_correct && (
                        <div className="space-y-0.5 font-mono text-[11px]">
                          <p className="text-[var(--error)]">SUBMITTED: {r.submitted_answer}</p>
                          <p className="text-[var(--success)]">CORRECT: {r.correct_answer}</p>
                        </div>
                      )}
                      {r.explanation && (
                        <p className="font-reading text-xs text-[var(--text-secondary)] pt-1">
                          {r.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button onClick={reset} className="btn-outline flex-1 py-2.5 gap-2 text-xs">
                <RotateCcw className="w-4 h-4" />
                <span>Practice Another</span>
              </button>
              <Link to="/library" className="btn-primary flex-1 py-2.5 gap-2 text-xs">
                <BookOpen className="w-4 h-4 text-black" />
                <span>Return to Library</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
