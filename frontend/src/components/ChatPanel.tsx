import { useState, useEffect, useRef } from 'react'
import { Send, Loader2, RefreshCw, AlertCircle, X, Sparkles, Brain } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getChatHistory, sendChatMessage } from '../api/chat'
import { ChatMessage } from '../types'
import { Button } from './ui/button'
import { Input } from './ui/input'

interface ChatPanelProps {
  documentId: string
  onClose?: () => void
  currentChapterTitle?: string
}

export default function ChatPanel({ documentId, onClose, currentChapterTitle }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchingHistory, setFetchingHistory] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const loadHistory = async () => {
    try {
      setFetchingHistory(true)
      setError(null)
      const res = await getChatHistory(documentId)
      setMessages(res.messages || [])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load AI companion history.')
    } finally {
      setFetchingHistory(false)
      setTimeout(scrollToBottom, 100)
    }
  }

  useEffect(() => {
    if (documentId) {
      loadHistory()
    }
  }, [documentId])

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading])

  const handleSend = async (messageText?: string) => {
    const text = (messageText || input).trim()
    if (!text || loading || !documentId) return

    setError(null)
    setInput('')

    const userMsg: ChatMessage = { role: 'user', content: text, created_at: new Date().toISOString() }
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    try {
      const assistantMsg = await sendChatMessage(documentId, text)
      setMessages((prev) => [...prev, assistantMsg])
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const workspaceActionChips = [
    currentChapterTitle ? `Summarize ${currentChapterTitle}` : "Summarize key concepts",
    "Explain simply",
    "Generate practice questions",
    "Extract key formulas"
  ]

  return (
    <div className="flex flex-col h-full bg-white border-l border-zinc-200 shadow-card text-zinc-950 font-sans">
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-100 bg-zinc-50/50">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-zinc-950 text-white flex items-center justify-center text-xs font-bold shadow-sm">
            AI
          </div>
          <div>
            <h3 className="font-bold text-sm text-zinc-950 flex items-center gap-1.5">
              Lumina AI Assistant
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
            </h3>
            <p className="text-[11px] text-zinc-500">Document Knowledge RAG</p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {fetchingHistory ? (
          <div className="flex flex-col items-center justify-center h-full space-y-3 text-zinc-400">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-950" />
            <p className="text-xs font-medium">Connecting Assistant...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-zinc-50 border border-zinc-200 text-zinc-950 flex items-center justify-center shadow-subtle">
              <Brain className="h-5 w-5" />
            </div>
            <div className="space-y-1 max-w-xs">
              <h4 className="font-bold text-sm text-zinc-950">
                Document AI Workspace
              </h4>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Ask questions about your uploaded PDF, request concept explanations, or generate active recall practice.
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isUser = msg.role === 'user'
            return (
              <div
                key={index}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="h-7 w-7 rounded-lg bg-zinc-950 text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                    AI
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed font-sans ${
                    isUser
                      ? 'bg-zinc-950 text-white font-medium rounded-br-none shadow-sm'
                      : 'bg-zinc-50 border border-zinc-200 text-zinc-900 rounded-bl-none shadow-subtle'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <div className="prose prose-zinc prose-xs max-w-none prose-p:leading-relaxed prose-pre:bg-zinc-900 prose-pre:text-white">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="h-7 w-7 rounded-lg bg-zinc-100 text-zinc-900 border border-zinc-200 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                    U
                  </div>
                )}
              </div>
            )
          })
        )}

        {loading && (
          <div className="flex gap-3 justify-start items-center">
            <div className="h-7 w-7 rounded-lg bg-zinc-950 text-white flex items-center justify-center shrink-0 text-xs font-bold">
              AI
            </div>
            <div className="bg-zinc-50 border border-zinc-200 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1.5">
              <span className="h-2 w-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="h-2 w-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="h-2 w-2 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center justify-between p-3 text-xs text-red-700 bg-red-50 rounded-xl border border-red-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => handleSend()}
              className="text-zinc-950 font-semibold hover:underline flex items-center gap-1"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Control */}
      <div className="p-4 border-t border-zinc-100 space-y-3 bg-white">
        <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
          {workspaceActionChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(chip)}
              disabled={loading}
              className="px-2.5 py-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 hover:text-zinc-950 whitespace-nowrap transition-colors disabled:opacity-50 text-[11px] font-medium"
            >
              <Sparkles className="h-3 w-3 inline mr-1 text-zinc-400" />
              {chip}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2"
        >
          <Input
            type="text"
            placeholder="Ask AI Assistant about this lesson..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="flex-1"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim()}
            size="icon"
            className="shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>

    </div>
  )
}
