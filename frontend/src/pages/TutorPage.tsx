import { useEffect, useState, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Sparkles, Send, BookOpen, Brain, Lightbulb
} from 'lucide-react'
import { getCourse } from '../api/courses'
import { sendChatMessage, getChatHistory } from '../api/chat'
import QuizModal from '../components/QuizModal'
import type { Course, ChatMessage } from '../types'

const SUGGESTED = [
  'Explain the main concept in simple terms',
  'Give me an analogy for this topic',
  'What are the key takeaways?',
  'Quiz me on this material',
]

export default function TutorPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const [course, setCourse]     = useState<Course | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput]       = useState('')
  const [sending, setSending]   = useState(false)
  const [quizOpen, setQuizOpen] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!courseId) return
    getCourse(courseId).then(setCourse).catch(() => {})
    getChatHistory(courseId).then(h => setMessages(h.messages)).catch(() => {})
  }, [courseId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(text?: string) {
    const msg = (text ?? input).trim()
    if (!msg || sending) return
    if (msg === 'Quiz me on this material') {
      setQuizOpen(true)
      return
    }

    setMessages(m => [...m, { role: 'user', content: msg }])
    setInput('')
    setSending(true)
    try {
      const res = await sendChatMessage(courseId!, msg)
      setMessages(m => [...m, res])
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: 'Something went wrong. Please try again.' }])
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex h-[calc(100dvh-60px)] bg-[var(--bg)] font-sans text-[var(--text-primary)] relative">
      {/* Left Sidebar — Course Context */}
      <aside className="w-72 shrink-0 hidden lg:flex flex-col border-r border-[var(--border)] bg-[var(--surface)]">
        <div className="p-4 border-b border-[var(--border)] space-y-1">
          <span className="mono-label text-[10px] text-[var(--text-faint)]">ACTIVE COURSE</span>
          <h2 className="font-sans text-sm font-bold text-[var(--text-primary)] truncate">
            {course?.title ?? 'Loading Course…'}
          </h2>
        </div>

        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          <div>
            <span className="mono-label text-[10px] text-[var(--text-faint)] block mb-2">CHAPTER CONTEXT</span>
            <div className="space-y-1">
              {course?.chapters?.map(ch => (
                <button
                  key={ch.id}
                  onClick={() => send(`Tell me about chapter: ${ch.title}`)}
                  className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-reading text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-2)] transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[var(--text-faint)] shrink-0" />
                  <span className="truncate">{ch.title}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mono-label text-[10px] text-[var(--text-faint)] block mb-2">QUICK PROMPTS</span>
            <div className="space-y-1.5">
              {SUGGESTED.map(q => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="w-full text-left flex items-start gap-2 p-2 rounded-md border border-[var(--border)] bg-[var(--surface-2)] text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" />
                  <span>{q}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Conversation Canvas */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[var(--bg)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-[var(--accent-dim)] border border-[var(--border-focus)] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            </div>
            <div>
              <h2 className="font-sans text-sm font-bold text-[var(--text-primary)]">Grounded AI Tutor</h2>
              <p className="font-mono text-[10px] text-[var(--text-faint)]">100% Citation Grounding</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="pill pill-accent text-[10px]">DOCUMENT ACTIVE</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-4">
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="max-w-xl mx-auto text-center py-16 space-y-6"
            >
              <div className="w-12 h-12 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center mx-auto">
                <Brain className="w-6 h-6 text-[var(--accent)]" />
              </div>
              <div className="space-y-2">
                <h3 className="font-sans font-bold text-xl text-[var(--text-primary)]">
                  Ask your Grounded Tutor
                </h3>
                <p className="font-reading text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                  Every answer is generated strictly using exact page citations and section references from your document.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {SUGGESTED.map(q => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="pill cursor-pointer hover:border-[var(--border-strong)] transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} max-w-3xl mx-auto w-full`}
            >
              <div
                className={`max-w-[85%] p-4 rounded-xl font-reading text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[var(--surface-2)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded-br-xs'
                    : 'bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)] rounded-bl-xs'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-1.5 mb-2 font-mono text-[10px] text-[var(--accent)]">
                    <Sparkles className="w-3 h-3" />
                    <span>CITING DOCUMENT</span>
                  </div>
                )}
                {msg.content}
              </div>
            </motion.div>
          ))}

          {sending && (
            <div className="flex justify-start max-w-3xl mx-auto w-full">
              <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border-focus)] rounded-bl-xs flex items-center gap-2">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 0.8, delay: i * 0.2, repeat: Infinity }}
                    className="w-2 h-2 rounded-xs bg-[var(--accent)]"
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-[var(--border)] bg-[var(--surface)] shrink-0">
          <div className="max-w-3xl mx-auto flex items-center gap-2">
            <input
              id="tutor-chat-input"
              type="text"
              className="flex-1 px-4 py-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] font-sans text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
              placeholder="Ask a question about your document..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); send() } }}
            />
            <button
              id="tutor-chat-send"
              onClick={() => send()}
              disabled={!input.trim() || sending}
              className={`p-3 rounded-lg border transition-colors ${
                input.trim()
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-black'
                  : 'bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text-faint)]'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Quiz Modal */}
      {quizOpen && course?.chapters?.[0]?.id && (
        <QuizModal
          chapterId={course.chapters[0].id}
          chapterTitle={course.chapters[0].title}
          onClose={() => setQuizOpen(false)}
        />
      )}
    </div>
  )
}
