import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { X, CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react'
import { generateQuiz, submitQuiz, getQuizAttempts } from '../api/quiz'
import type { QuizQuestion, QuizAttemptItem, QuizSubmitResponse } from '../types'

interface QuizModalProps {
  chapterId: string
  chapterTitle?: string
  onClose: () => void
}

type Mode = 'attempts' | 'loading' | 'active' | 'submitting' | 'results' | 'error'

export default function QuizModal({ chapterId, chapterTitle, onClose }: QuizModalProps) {
  const [mode, setMode]               = useState<Mode>('attempts')
  const [attempts, setAttempts]       = useState<QuizAttemptItem[]>([])
  const [questions, setQuestions]     = useState<QuizQuestion[]>([])
  const [attemptId, setAttemptId]     = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers]         = useState<Record<string, string>>({})
  const [results, setResults]         = useState<QuizSubmitResponse | null>(null)
  const [errorMsg, setErrorMsg]       = useState<string | null>(null)

  // Check attempts on mount
  useEffect(() => {
    getQuizAttempts(chapterId)
      .then(list => {
        if (list && list.length > 0) {
          setAttempts(list)
          setMode('attempts')
        } else {
          startNewQuiz()
        }
      })
      .catch(() => startNewQuiz())
  }, [chapterId])

  const startNewQuiz = useCallback(async () => {
    setMode('loading')
    setErrorMsg(null)
    setAnswers({})
    setCurrentIndex(0)
    setResults(null)
    try {
      const res = await generateQuiz(chapterId)
      setAttemptId(res.attempt_id)
      setQuestions(res.questions || [])
      setMode('active')
    } catch (e: any) {
      setErrorMsg(e?.response?.data?.detail ?? e?.message ?? 'Failed to generate quiz.')
      setMode('error')
    }
  }, [chapterId])

  const handleAnswerSelect = (questionId: string, val: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: val }))
  }

  const handleSubmit = async () => {
    if (!attemptId) return
    setMode('submitting')
    setErrorMsg(null)
    try {
      const res = await submitQuiz(attemptId, answers)
      setResults(res)
      setMode('results')
    } catch (e: any) {
      setErrorMsg(e?.response?.data?.detail ?? e?.message ?? 'Failed to submit quiz.')
      setMode('error')
    }
  }

  const currentQ = questions[currentIndex]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-[0_24px_48px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[85dvh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--surface-2)] shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" />
            <span className="font-sans text-xs font-bold text-[var(--text-primary)]">
              CHAPTER QUIZ {chapterTitle ? `— ${chapterTitle.toUpperCase()}` : ''}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[var(--text-faint)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col justify-between">
          {/* Mode 1: Loading */}
          {(mode === 'loading' || mode === 'submitting') && (
            <div className="flex flex-col items-center justify-center my-auto space-y-4 py-16 text-center">
              <div className="w-6 h-6 border-2 border-[var(--border)] border-t-[var(--accent)] rounded-full animate-spin" />
              <p className="font-mono text-xs text-[var(--text-faint)]">
                {mode === 'submitting' ? 'Scoring quiz submission...' : 'Generating quiz questions...'}
              </p>
            </div>
          )}

          {/* Mode 2: Error */}
          {mode === 'error' && (
            <div className="flex flex-col items-center justify-center my-auto space-y-4 py-12 text-center">
              <p className="font-reading text-xs text-[var(--error)]">{errorMsg}</p>
              <button onClick={startNewQuiz} className="btn-outline btn-primary-sm">
                Try Again
              </button>
            </div>
          )}

          {/* Mode 3: Previous Attempts List */}
          {mode === 'attempts' && (
            <div className="space-y-6">
              <div>
                <span className="mono-label text-[10px] text-[var(--text-faint)] block mb-1">
                  PAST QUIZ ATTEMPTS
                </span>
                <h3 className="font-sans text-lg font-bold text-[var(--text-primary)]">
                  Quiz History
                </h3>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {attempts.map((att, i) => (
                  <div
                    key={att.id || i}
                    className="flex items-center justify-between p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)]"
                  >
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {att.created_at ? new Date(att.created_at).toLocaleDateString() : `Attempt #${i + 1}`}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                      Score: {att.score}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button onClick={onClose} className="btn-outline btn-primary-sm">
                  Close
                </button>
                <button onClick={startNewQuiz} className="btn-primary btn-primary-sm">
                  Start New Quiz
                </button>
              </div>
            </div>
          )}

          {/* Mode 4: Active Question Flow */}
          {mode === 'active' && currentQ && (
            <div className="space-y-6 flex-1 flex flex-col justify-between">
              <div>
                {/* Progress Header */}
                <div className="flex items-center justify-between mb-4 border-b border-[var(--border)] pb-3">
                  <span className="mono-label text-[11px] text-[var(--text-faint)]">
                    QUESTION {currentIndex + 1} / {questions.length}
                  </span>
                  <span className="pill text-[10px] uppercase font-mono">
                    {currentQ.type || 'mcq'}
                  </span>
                </div>

                {/* Question Text */}
                <h3 className="font-sans text-base sm:text-lg font-semibold text-[var(--text-primary)] mb-6 leading-snug">
                  {currentQ.question}
                </h3>

                {/* Question Inputs */}
                <div className="space-y-2.5">
                  {/* MCQ Options */}
                  {(!currentQ.type || currentQ.type === 'mcq') && (
                    currentQ.options?.map((opt, i) => {
                      const isSelected = answers[currentQ.id] === opt
                      return (
                        <button
                          key={i}
                          onClick={() => handleAnswerSelect(currentQ.id, opt)}
                          className={`w-full text-left p-3.5 rounded-lg border text-xs sm:text-sm transition-all flex items-center justify-between ${
                            isSelected
                              ? 'border-[var(--border-focus)] bg-[var(--accent-dim)] text-[var(--text-primary)] font-medium'
                              : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span>{opt}</span>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                            isSelected ? 'border-[var(--accent)] bg-[var(--accent)] text-black font-bold' : 'border-[var(--border-strong)]'
                          }`}>
                            {isSelected && '✓'}
                          </div>
                        </button>
                      )
                    })
                  )}

                  {/* True / False Buttons */}
                  {currentQ.type === 'true_false' && (
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      {['True', 'False'].map((tf) => {
                        const isSelected = answers[currentQ.id]?.toLowerCase() === tf.toLowerCase()
                        return (
                          <button
                            key={tf}
                            onClick={() => handleAnswerSelect(currentQ.id, tf)}
                            className={`py-4 rounded-lg border text-center font-sans font-semibold text-sm transition-all ${
                              isSelected
                                ? 'border-[var(--border-focus)] bg-[var(--accent-dim)] text-[var(--text-primary)]'
                                : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            {tf}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  {/* Short Answer Input */}
                  {currentQ.type === 'short_answer' && (
                    <textarea
                      rows={3}
                      className="w-full p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:border-[var(--border-focus)] outline-none resize-none font-reading"
                      placeholder="Type your answer here..."
                      value={answers[currentQ.id] || ''}
                      onChange={e => handleAnswerSelect(currentQ.id, e.target.value)}
                    />
                  )}
                </div>
              </div>

              {/* Navigation Controls */}
              <div className="pt-6 border-t border-[var(--border)] flex items-center justify-between">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(i => i - 1)}
                  className="btn-outline btn-primary-sm gap-1 text-xs disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {currentIndex < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIndex(i => i + 1)}
                    className="btn-primary btn-primary-sm gap-1 text-xs"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4 text-black" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    className="btn-primary btn-primary-sm gap-1.5 text-xs"
                  >
                    <span>Submit Quiz</span>
                    <CheckCircle2 className="w-4 h-4 text-black" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Mode 5: Results Screen */}
          {mode === 'results' && results && (
            <div className="space-y-6">
              {/* Score Header */}
              <div className="text-center py-4 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl space-y-1">
                <span className="mono-label text-[10px] text-[var(--text-faint)]">QUIZ RESULT</span>
                <div className="font-sans text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
                  {results.score} / {results.total}
                </div>
                <p className="font-mono text-xs text-[var(--accent)] font-semibold">
                  {Math.round((results.score / results.total) * 100)}% SCORE
                </p>
              </div>

              {/* Question Breakdown */}
              <div className="space-y-3">
                <span className="mono-label text-[10px] text-[var(--text-faint)] block">BREAKDOWN</span>
                {results.results?.map((res, i) => (
                  <div
                    key={res.question_id || i}
                    className={`p-3.5 rounded-lg bg-[var(--surface-2)] space-y-2 ${
                      res.is_correct
                        ? 'border-l-2 border-[var(--success)] border-y border-r border-[var(--border)]'
                        : 'border-l-2 border-[var(--error)] border-y border-r border-[var(--border)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-sans text-xs font-semibold text-[var(--text-primary)]">
                        {i + 1}. {res.question}
                      </p>
                      <span className={`font-mono text-xs font-bold ${res.is_correct ? 'text-[var(--success)]' : 'text-[var(--error)]'}`}>
                        {res.is_correct ? '+' : '-'}
                      </span>
                    </div>

                    <div className="font-mono text-[11px] space-y-0.5">
                      <p className="text-[var(--text-secondary)]">Your Answer: <span className="text-[var(--text-primary)]">{res.submitted_answer || 'None'}</span></p>
                      {!res.is_correct && (
                        <p className="text-[var(--accent)]">Correct: {res.correct_answer}</p>
                      )}
                    </div>

                    {res.explanation && (
                      <p className="font-reading text-[11px] text-[var(--text-faint)] pt-1 border-t border-[var(--border)]">
                        {res.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Results Action Bar */}
              <div className="pt-4 flex justify-end gap-3 border-t border-[var(--border)]">
                <button onClick={onClose} className="btn-outline btn-primary-sm">
                  Close
                </button>
                <button onClick={startNewQuiz} className="btn-primary btn-primary-sm">
                  Retake Quiz
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
