import { useEffect, useState, useRef } from 'react'
import { useParams, useLocation, useSearchParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  ChevronLeft, ChevronRight, CheckCircle2, Circle, Menu, X,
  MessageSquare, Sparkles, Send, Check, Layers, GitFork, HelpCircle
} from 'lucide-react'
import { getCourse } from '../api/courses'
import { updateLessonProgress } from '../api/progress'
import { sendChatMessage, getChatHistory } from '../api/chat'
import FlashcardDeck from '../components/FlashcardDeck'
import QuizModal from '../components/QuizModal'
import type { Course, Chapter, Lesson, ChatMessage } from '../types'

export default function CourseReaderPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [course, setCourse]           = useState<Course | null>(null)
  const [loading, setLoading]         = useState(true)
  const [activeChapter, setActiveChapter] = useState(0)
  const [activeLesson, setActiveLesson]   = useState(0)
  const [completed, setCompleted]     = useState<Set<string>>(new Set())
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [aiOpen, setAiOpen]           = useState(false)

  // Feature Modals State
  const [flashcardOpen, setFlashcardOpen] = useState(false)
  const [quizOpen, setQuizOpen]           = useState(false)

  useEffect(() => {
    if (!courseId) return
    getCourse(courseId)
      .then(c => { setCourse(c); setLoading(false) })
      .catch(() => setLoading(false))
  }, [courseId])

  // Handle lesson navigation from Mindmap or Search result state
  useEffect(() => {
    if (!course) return
    const targetLessonId = (location.state as any)?.lessonId || searchParams.get('lessonId')
    if (!targetLessonId) return

    course.chapters.forEach((ch, ci) => {
      ch.lessons.forEach((les, li) => {
        if (les.id === targetLessonId) {
          setActiveChapter(ci)
          setActiveLesson(li)
        }
      })
    })
  }, [course, location.state, searchParams])

  const lesson: Lesson | null = course?.chapters?.[activeChapter]?.lessons?.[activeLesson] ?? null
  const chapter: Chapter | null = course?.chapters?.[activeChapter] ?? null
  const totalLessons = course?.chapters?.reduce((a, c) => a + c.lessons.length, 0) ?? 0

  function markDone() {
    if (!lesson) return
    const next = new Set(completed)
    next.add(lesson.id)
    setCompleted(next)
    updateLessonProgress(lesson.id, { completed: true, time_spent_seconds: 0 }).catch(() => {})
    // advance
    const lessons = chapter?.lessons ?? []
    if (activeLesson < lessons.length - 1) {
      setActiveLesson(l => l + 1)
    } else if (activeChapter < (course?.chapters?.length ?? 0) - 1) {
      setActiveChapter(c => c + 1)
      setActiveLesson(0)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100dvh-60px)] bg-black">
        <div className="w-6 h-6 border-2 border-[var(--border)] border-t-[var(--accent)] rounded-full animate-spin" />
      </div>
    )
  }

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100dvh-60px)] text-center px-4 bg-black">
        <p className="font-sans text-lg font-semibold text-[var(--text-secondary)] mb-4">
          Course record not found
        </p>
        <Link to="/library" className="btn-outline">
          Return to Library
        </Link>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100dvh-60px)] relative overflow-hidden bg-[var(--bg)] text-[var(--text-primary)] font-sans">

      {/* ── Left: Course Map Sidebar ─────────────────────── */}
      <>
        {/* Mobile Backdrop */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-30 bg-black/70 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </AnimatePresence>

        <aside
          className={`fixed lg:relative z-40 lg:z-auto w-72 h-full flex flex-col transition-transform duration-300 border-r border-[var(--border)] bg-[var(--surface)] ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border)] shrink-0">
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] truncate">
              {course.title}
            </h2>
            <button className="p-1 text-[var(--text-faint)] hover:text-[var(--text-primary)] lg:hidden" onClick={() => setSidebarOpen(false)}>
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Progress Overview */}
          <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-2)]">
            <div className="flex justify-between font-mono text-[11px] text-[var(--text-faint)] mb-1.5">
              <span>PROGRESS</span>
              <span>{completed.size} / {totalLessons} LESSONS</span>
            </div>
            <div className="h-1 rounded-full bg-[var(--surface-3)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
                style={{ width: `${totalLessons > 0 ? Math.round((completed.size / totalLessons) * 100) : 0}%` }}
              />
            </div>
          </div>

          {/* Chapters & Lessons Tree */}
          <div className="flex-1 overflow-y-auto py-3 space-y-4 px-2">
            {course.chapters.map((ch, ci) => (
              <div key={ch.id} className="space-y-1">
                <button
                  className="w-full flex items-center justify-between px-3 py-1.5 text-left transition-colors"
                  onClick={() => { setActiveChapter(ci); setActiveLesson(0); setSidebarOpen(false) }}
                >
                  <span className={`font-sans text-xs font-semibold tracking-wider uppercase truncate ${ci === activeChapter ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'}`}>
                    {ch.title}
                  </span>
                </button>

                {/* Chapter Underline Progress Track */}
                <div className="h-[2px] w-full bg-[var(--surface-3)] mb-2">
                  <div
                    className="h-full bg-[var(--accent)]"
                    style={{
                      width: `${
                        ch.lessons.length > 0
                          ? (ch.lessons.filter(l => completed.has(l.id)).length / ch.lessons.length) * 100
                          : 0
                      }%`
                    }}
                  />
                </div>

                <div className="space-y-0.5 pl-2">
                  {ch.lessons.map((les, li) => {
                    const isActive = ci === activeChapter && li === activeLesson
                    const isDone = completed.has(les.id)
                    return (
                      <button
                        key={les.id}
                        onClick={() => { setActiveChapter(ci); setActiveLesson(li); setSidebarOpen(false) }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-left transition-all text-xs ${
                          isActive
                            ? 'bg-[var(--surface-2)] text-[var(--accent)] font-semibold border-l-2 border-[var(--accent)]'
                            : isDone
                            ? 'text-[var(--text-secondary)] hover:bg-[var(--surface-2)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)]'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                        ) : (
                          <Circle className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[var(--accent)]' : 'text-[var(--border-strong)]'}`} />
                        )}
                        <span className="truncate font-reading">{les.title}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </>

      {/* ── Center: Reading Canvas ───────────────────────── */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
        {/* Top Control Bar with Mindmap, Flashcards, Quiz triggers */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--surface)] shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button className="lg:hidden p-1.5 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)]" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <span className="mono-label text-[10px] text-[var(--text-faint)] block truncate">{chapter?.title}</span>
              <h3 className="font-sans text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                {lesson?.title}
              </h3>
            </div>
          </div>

          {/* Action Buttons: Mind Map, Flashcards, Take Quiz, AI Tutor */}
          <div className="flex items-center gap-2">
            <Link
              to={`/courses/${courseId}/mindmap`}
              className="btn-outline btn-primary-sm gap-1.5 font-mono text-xs hidden sm:inline-flex"
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Mind Map</span>
            </Link>

            {chapter && (
              <>
                <button
                  onClick={() => setFlashcardOpen(true)}
                  className="btn-outline btn-primary-sm gap-1.5 font-mono text-xs hidden sm:inline-flex"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Flashcards</span>
                </button>

                <button
                  onClick={() => setQuizOpen(true)}
                  className="btn-outline btn-primary-sm gap-1.5 font-mono text-xs hidden sm:inline-flex"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Take Quiz</span>
                </button>
              </>
            )}

            <button
              id="open-ai-tutor"
              onClick={() => setAiOpen(!aiOpen)}
              className={`btn-primary-sm gap-1.5 font-mono text-xs ${aiOpen ? 'btn-primary' : 'btn-outline'}`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Tutor</span>
            </button>
          </div>
        </div>

        {/* Lesson Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-6 py-10 space-y-8">
            {lesson ? (
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                {/* Lesson Title Header */}
                <h1 className="font-sans font-extrabold text-2xl sm:text-4xl text-[var(--text-primary)] tracking-[-0.03em]">
                  {lesson.title}
                </h1>

                {/* Markdown Reading Content */}
                <div className="font-reading text-sm sm:text-base text-[var(--text-primary)] leading-[1.7] space-y-4">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        return inline ? (
                          <code className="kbd text-xs" {...props}>
                            {children}
                          </code>
                        ) : (
                          <div className="my-4 p-4 rounded-lg bg-[var(--surface)] border border-[var(--border)] font-mono text-xs overflow-x-auto text-[var(--text-primary)]">
                            <code {...props}>{children}</code>
                          </div>
                        )
                      }
                    }}
                  >
                    {lesson.content}
                  </ReactMarkdown>
                </div>

                {/* Key Takeaways Card */}
                {lesson.key_takeaways?.length > 0 && (
                  <div className="bento-card p-5 bg-[var(--accent-dim)] border border-[var(--border-focus)] space-y-3">
                    <div className="flex items-center gap-2 text-[var(--accent)] font-mono text-xs font-semibold">
                      <Sparkles className="w-4 h-4" />
                      <span>KEY TAKEAWAYS</span>
                    </div>
                    <ul className="space-y-2">
                      {lesson.key_takeaways.map((t, i) => (
                        <li key={i} className="flex items-start gap-2.5 font-reading text-xs sm:text-sm text-[var(--text-primary)]">
                          <Check className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Completion & Page Navigation */}
                <div className="pt-6 border-t border-[var(--border)] flex items-center justify-between gap-4">
                  <button
                    disabled={activeChapter === 0 && activeLesson === 0}
                    onClick={() => {
                      if (activeLesson > 0) setActiveLesson(l => l - 1)
                      else if (activeChapter > 0) {
                        const prevCh = course.chapters[activeChapter - 1]
                        setActiveChapter(c => c - 1)
                        setActiveLesson(prevCh.lessons.length - 1)
                      }
                    }}
                    className="btn-outline btn-primary-sm gap-1 text-xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <button
                    id="mark-lesson-done"
                    onClick={markDone}
                    className={`btn-primary-sm gap-2 text-xs ${completed.has(lesson.id) ? 'btn-outline' : 'btn-primary'}`}
                  >
                    {completed.has(lesson.id) ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                        <span>Completed</span>
                      </>
                    ) : (
                      <>
                        <span>Mark as Complete</span>
                        <ChevronRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ) : (
              <p className="font-mono text-xs text-[var(--text-faint)] text-center py-20">
                Select a lesson from the sidebar to begin reading.
              </p>
            )}
          </div>
        </div>
      </main>

      {/* ── Right: Embedded AI Copilot Panel ─────────────────── */}
      <AnimatePresence>
        {aiOpen && lesson && (
          <motion.aside
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="w-96 shrink-0 hidden lg:flex flex-col border-l border-[var(--border)] bg-[var(--surface)]"
          >
            <AICopilot courseId={courseId!} lessonTitle={lesson.title} />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Flashcards Deck Modal */}
      {flashcardOpen && chapter && (
        <FlashcardDeck
          chapterId={chapter.id}
          chapterTitle={chapter.title}
          onClose={() => setFlashcardOpen(false)}
        />
      )}

      {/* Chapter Quiz Modal */}
      {quizOpen && chapter && (
        <QuizModal
          chapterId={chapter.id}
          chapterTitle={chapter.title}
          onClose={() => setQuizOpen(false)}
        />
      )}
    </div>
  )
}

function AICopilot({ courseId, lessonTitle }: { courseId: string; lessonTitle: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput]       = useState('')
  const [sending, setSending]   = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    getChatHistory(courseId)
      .then(h => setMessages(h.messages))
      .catch(() => {})
  }, [courseId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    if (!input.trim() || sending) return
    const userMsg: ChatMessage = { role: 'user', content: input.trim() }
    setMessages(m => [...m, userMsg])
    setInput('')
    setSending(true)
    try {
      const res = await sendChatMessage(courseId, input.trim())
      setMessages(m => [...m, res])
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: 'Sorry, I encountered an error.' }])
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-2)]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--accent)]" />
          <span className="font-sans text-xs font-bold text-[var(--text-primary)]">GROUNDED TUTOR</span>
        </div>
        <span className="mono-label text-[10px] text-[var(--text-faint)]">RAG v2.4</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 font-reading text-xs">
        {messages.length === 0 && (
          <div className="text-center py-12 space-y-2">
            <MessageSquare className="w-8 h-8 text-[var(--text-faint)] mx-auto" />
            <p className="font-mono text-xs text-[var(--text-faint)]">
              Ask anything about <br />
              <span className="text-[var(--text-primary)]">"{lessonTitle}"</span>
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[90%] p-3 rounded-lg leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[var(--surface-2)] text-[var(--text-primary)] rounded-br-xs border border-[var(--border)]'
                  : 'bg-[var(--surface)] text-[var(--text-primary)] rounded-bl-xs border border-[var(--border)]'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="p-3 rounded-lg bg-[var(--accent-dim)] border border-[var(--border-focus)] flex items-center gap-1.5">
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 0.8, delay: i * 0.2, repeat: Infinity }}
                  className="w-1.5 h-1.5 rounded-xs bg-[var(--accent)]"
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input Row */}
      <div className="p-3 border-t border-[var(--border)] bg-[var(--surface-2)]">
        <div className="flex items-center gap-2">
          <input
            id="ai-chat-input"
            type="text"
            className="flex-1 px-3 py-2 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none"
            placeholder="Ask grounded question..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') { e.preventDefault(); send() }
            }}
          />
          <button
            id="ai-chat-send"
            onClick={send}
            disabled={!input.trim() || sending}
            className="p-2 rounded-md bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </>
  )
}
