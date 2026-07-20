import { useState, useEffect } from 'react'
import {
  HelpCircle,
  Loader2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  X,
  ChevronLeft,
  ChevronRight,
  Send,
  Calendar,
  Sparkles,
  AlertCircle
} from 'lucide-react'
import {
  generateQuiz,
  submitQuiz,
  getQuizAttempts
} from '../api/quiz'
import {
  QuizQuestion,
  QuizSubmitResponse,
  QuizAttemptItem
} from '../types'
import { Button } from './ui/button'
import { Badge } from './ui/badge'

interface QuizModalProps {
  chapterId: string
  chapterTitle: string
  isOpen: boolean
  onClose: () => void
}

type QuizView = 'initial' | 'loading' | 'active' | 'submitting' | 'results'

export default function QuizModal({
  chapterId,
  chapterTitle,
  isOpen,
  onClose
}: QuizModalProps) {
  const [view, setView] = useState<QuizView>('initial')
  const [attempts, setAttempts] = useState<QuizAttemptItem[]>([])
  const [loadingAttempts, setLoadingAttempts] = useState(true)

  const [attemptId, setAttemptId] = useState<string>('')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState<number>(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})

  const [quizResults, setQuizResults] = useState<QuizSubmitResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && chapterId) {
      loadAttempts()
      setView('initial')
      setError(null)
    }
  }, [isOpen, chapterId])

  const loadAttempts = async () => {
    try {
      setLoadingAttempts(true)
      const data = await getQuizAttempts(chapterId)
      setAttempts(data || [])
    } catch (err) {
      console.error('Failed to load past attempts:', err)
    } finally {
      setLoadingAttempts(false)
    }
  }

  const handleStartQuiz = async () => {
    try {
      setView('loading')
      setError(null)
      const data = await generateQuiz(chapterId)
      setAttemptId(data.attempt_id)
      setQuestions(data.questions || [])
      setCurrentIndex(0)
      setAnswers({})
      setView('active')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate quiz. Please try again.')
      setView('initial')
    }
  }

  const handleAnswerChange = (qId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }))
  }

  const handleSubmitQuiz = async () => {
    try {
      setView('submitting')
      setError(null)
      const res = await submitQuiz(attemptId, answers)
      setQuizResults(res)
      setView('results')
      loadAttempts()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit quiz. Please try again.')
      setView('active')
    }
  }

  if (!isOpen) return null

  const currentQ = questions[currentIndex]
  const isLastQuestion = currentIndex === questions.length - 1
  const answeredCount = Object.keys(answers).filter((k) => answers[k]?.trim()).length

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm p-4">
      <div className="bg-white border border-zinc-200 w-full max-w-2xl rounded-3xl shadow-modal flex flex-col overflow-hidden font-sans">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-zinc-950 text-white flex items-center justify-center shadow-sm">
              <HelpCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-base sm:text-lg text-zinc-950 truncate max-w-xs sm:max-w-md">
                Chapter Evaluation: {chapterTitle}
              </h2>
              <p className="text-xs text-zinc-500">Active Recall Assessment</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[80vh]">
          {error && (
            <div className="p-4 text-xs bg-red-50 text-red-700 rounded-2xl border border-red-200 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* INITIAL VIEW */}
          {view === 'initial' && (
            <div className="space-y-6">
              <div className="p-8 rounded-3xl bg-zinc-50 border border-zinc-200/80 text-center space-y-4 shadow-subtle">
                <div className="h-12 w-12 rounded-2xl bg-white border border-zinc-200 text-zinc-950 flex items-center justify-center mx-auto shadow-subtle">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-950">
                    Ready to test your comprehension?
                  </h3>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
                    Take an AI-synthesized active recall quiz tailored specifically to this chapter's key learning points.
                  </p>
                </div>
                <Button onClick={handleStartQuiz} className="gap-2 mx-auto">
                  <Sparkles className="h-4 w-4" />
                  <span>Start New Quiz</span>
                </Button>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-zinc-400" />
                  Previous Quiz Attempts
                </h4>

                {loadingAttempts ? (
                  <div className="flex items-center justify-center p-6 text-zinc-400 text-xs gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-zinc-950" />
                    <span>Loading past attempts...</span>
                  </div>
                ) : attempts.length === 0 ? (
                  <p className="text-xs text-zinc-400 italic p-4 text-center border border-dashed border-zinc-200 rounded-2xl">
                    No previous quiz attempts recorded for this chapter yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {attempts.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between p-3.5 bg-zinc-50 rounded-2xl border border-zinc-200 text-xs font-sans"
                      >
                        <div className="flex items-center gap-2 text-zinc-600">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                          <span>{new Date(att.created_at).toLocaleDateString()} at {new Date(att.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-zinc-500">Score:</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${att.score >= 70 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                            {att.score}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* LOADING STATE */}
          {(view === 'loading' || view === 'submitting') && (
            <div className="flex flex-col items-center justify-center py-16 space-y-4 text-center">
              <Loader2 className="h-8 w-8 text-zinc-950 animate-spin" />
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-zinc-950">
                  {view === 'loading' ? 'Generating Quiz Questions...' : 'Evaluating Answers...'}
                </h3>
                <p className="text-xs text-zinc-500">
                  {view === 'loading'
                    ? 'Synthesizing adaptive active recall questions from your course content.'
                    : 'Calculating score and generating detailed explanations.'}
                </p>
              </div>
            </div>
          )}

          {/* ACTIVE QUIZ VIEW */}
          {view === 'active' && currentQ && (
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs text-zinc-500">
                  <span className="font-semibold text-zinc-950">Question {currentIndex + 1} of {questions.length}</span>
                  <span>{answeredCount} of {questions.length} answered</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
                  <div className="h-full bg-zinc-950 transition-all duration-300" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
                </div>
              </div>

              <div className="p-6 rounded-3xl border border-zinc-200 bg-white space-y-4 shadow-subtle">
                <Badge variant="secondary" className="bg-zinc-100 text-zinc-900 border-zinc-200">
                  {currentQ.type || 'MCQ'}
                </Badge>
                <h3 className="text-lg font-bold text-zinc-950 leading-snug">
                  {currentQ.question}
                </h3>

                {currentQ.options && currentQ.options.length > 0 && (
                  <div className="space-y-2.5 pt-2">
                    {currentQ.options.map((opt, idx) => {
                      const isSelected = answers[currentQ.id] === opt
                      return (
                        <button
                          key={idx}
                          onClick={() => handleAnswerChange(currentQ.id, opt)}
                          className={`w-full flex items-center gap-3 p-4 rounded-2xl border text-xs font-sans text-left transition-all ${
                            isSelected
                              ? 'border-zinc-950 bg-zinc-950 text-white font-semibold shadow-sm'
                              : 'border-zinc-200 bg-white text-zinc-950 hover:bg-zinc-50'
                          }`}
                        >
                          <div className={`h-5 w-5 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0 ${
                            isSelected ? 'border-white bg-white text-zinc-950' : 'border-zinc-300 text-zinc-500'
                          }`}>
                            {isSelected ? '✓' : String.fromCharCode(65 + idx)}
                          </div>
                          <span className="leading-snug">{opt}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="secondary"
                  onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="gap-1"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </Button>

                {isLastQuestion ? (
                  <Button
                    onClick={handleSubmitQuiz}
                    disabled={answeredCount === 0}
                    className="gap-2"
                  >
                    <Send className="h-4 w-4" />
                    <span>Submit Quiz</span>
                  </Button>
                ) : (
                  <Button
                    onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                    className="gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* RESULTS VIEW */}
          {view === 'results' && quizResults && (
            <div className="space-y-6">
              <div className="flex flex-col items-center justify-center p-6 rounded-3xl bg-zinc-50 border border-zinc-200 text-center space-y-3">
                <div className={`h-20 w-20 rounded-2xl flex items-center justify-center text-3xl font-black font-mono shadow-sm ${quizResults.score >= 70 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                  {quizResults.score}%
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-950">
                    {quizResults.score >= 70 ? 'Mastery Achieved!' : 'Keep Learning!'}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    You scored {quizResults.score}% on chapter "{chapterTitle}". Review breakdown below.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Detailed Feedback</h4>

                {quizResults.results.map((res, idx) => (
                  <div key={idx} className={`p-4 rounded-2xl border space-y-2 text-xs font-sans ${res.is_correct ? 'border-emerald-200 bg-emerald-50/50' : 'border-red-200 bg-red-50/50'}`}>
                    <div className="flex items-start gap-2.5">
                      {res.is_correct ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
                      )}
                      <h5 className="font-bold text-zinc-950 text-sm">
                        {idx + 1}. {res.question}
                      </h5>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-zinc-200 space-y-1">
                      <div>
                        <span className="text-zinc-500 font-medium">Your Answer: </span>
                        <span className={`font-bold ${res.is_correct ? 'text-emerald-700' : 'text-red-700'}`}>
                          {res.submitted_answer}
                        </span>
                      </div>
                      {!res.is_correct && (
                        <div>
                          <span className="text-zinc-500 font-medium">Correct Answer: </span>
                          <span className="font-bold text-emerald-700">{res.correct_answer}</span>
                        </div>
                      )}
                    </div>

                    <p className="text-zinc-600 leading-relaxed pt-1">
                      <strong className="text-zinc-950">Explanation: </strong>
                      {res.explanation}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                <Button
                  variant="secondary"
                  onClick={handleStartQuiz}
                  className="gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Retake Quiz</span>
                </Button>

                <Button onClick={onClose}>
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
