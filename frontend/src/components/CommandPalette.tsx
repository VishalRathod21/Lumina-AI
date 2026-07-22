import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, BookOpen, ArrowRight, Loader2 } from 'lucide-react'
import { search } from '../api/search'
import type { SearchResultItem } from '../types'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery]           = useState('')
  const [results, setResults]       = useState<SearchResultItem[]>([])
  const [loading, setLoading]       = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
      setQuery('')
      setResults([])
      setSelectedIndex(0)
    }
  }, [isOpen])

  // Debounced Search API call
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    const handler = setTimeout(() => {
      search(query.trim())
        .then(res => {
          setResults(res.results || [])
          setSelectedIndex(0)
        })
        .catch(() => setResults([]))
        .finally(() => setLoading(false))
    }, 350)

    return () => clearTimeout(handler)
  }, [query])

  const handleSelectResult = useCallback((item: SearchResultItem) => {
    onClose()
    if (item.lesson_id) {
      navigate(`/courses/${item.course_id}`, { state: { lessonId: item.lesson_id } })
    } else {
      navigate(`/courses/${item.course_id}`)
    }
  }, [navigate, onClose])

  // Keyboard navigation inside Palette
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex(i => (results.length > 0 ? (i + 1) % results.length : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex(i => (results.length > 0 ? (i - 1 + results.length) % results.length : 0))
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault()
        handleSelectResult(results[selectedIndex])
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, results, selectedIndex, onClose, handleSelectResult])

  if (!isOpen) return null

  // Group results by course_title
  const groupedResults: Record<string, SearchResultItem[]> = {}
  results.forEach(r => {
    const key = r.course_title || 'General Results'
    if (!groupedResults[key]) groupedResults[key] = []
    groupedResults[key].push(r)
  })

  let flatIndexCounter = 0

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, y: -16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.98 }}
          transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-2xl bg-[var(--surface)] border border-[var(--border-strong)] rounded-2xl shadow-[0_32px_64px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[75dvh]"
        >
          {/* Top Search Input Row */}
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)] bg-[var(--surface-2)] shrink-0">
            <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              className="flex-1 bg-transparent font-sans text-sm text-[var(--text-primary)] placeholder-[var(--text-faint)] outline-none"
              placeholder="Search your courses, topics, or lessons... (Cmd+K)"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            {loading ? (
              <Loader2 className="w-4 h-4 text-[var(--accent)] animate-spin shrink-0" />
            ) : query ? (
              <button onClick={() => setQuery('')} className="p-1 text-[var(--text-faint)] hover:text-[var(--text-primary)]">
                <X className="w-4 h-4" />
              </button>
            ) : (
              <span className="kbd text-[10px]">ESC</span>
            )}
          </div>

          {/* Results List */}
          <div className="p-2 overflow-y-auto flex-1 space-y-4">
            {query.trim().length < 2 ? (
              <div className="py-12 text-center space-y-2">
                <Search className="w-8 h-8 text-[var(--text-faint)] mx-auto opacity-50" />
                <p className="font-mono text-xs text-[var(--text-faint)]">
                  Search across all enrolled courses and generated lessons
                </p>
              </div>
            ) : results.length === 0 && !loading ? (
              <div className="py-12 text-center space-y-1 font-mono text-xs text-[var(--text-faint)]">
                No matching results found for "{query}".
              </div>
            ) : (
              Object.entries(groupedResults).map(([courseTitle, items]) => (
                <div key={courseTitle} className="space-y-1">
                  <div className="px-3 py-1 font-mono text-[10px] uppercase font-semibold text-[var(--accent)] flex items-center gap-1.5">
                    <BookOpen className="w-3 h-3" />
                    <span>{courseTitle}</span>
                  </div>

                  <div className="space-y-0.5">
                    {items.map(item => {
                      const itemIndex = flatIndexCounter++
                      const isSelected = itemIndex === selectedIndex
                      return (
                        <div
                          key={item.lesson_id || item.chapter_id || itemIndex}
                          onClick={() => handleSelectResult(item)}
                          className={`p-3 rounded-lg cursor-pointer transition-all flex items-start justify-between gap-3 ${
                            isSelected
                              ? 'bg-[var(--surface-2)] border border-[var(--border-focus)]'
                              : 'hover:bg-[var(--surface-2)] border border-transparent'
                          }`}
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex items-center gap-2 font-sans text-xs font-semibold text-[var(--text-primary)]">
                              <span className="truncate">{item.lesson_title || item.chapter_title}</span>
                              <span className="pill text-[9px]">{item.type}</span>
                            </div>
                            <p className="font-reading text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                              {item.snippet}
                            </p>
                          </div>
                          <ArrowRight className={`w-4 h-4 shrink-0 mt-1 transition-transform ${isSelected ? 'text-[var(--accent)] translate-x-1' : 'text-[var(--text-faint)]'}`} />
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Shortcuts */}
          <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-2)] flex items-center justify-between font-mono text-[10px] text-[var(--text-faint)] shrink-0">
            <div className="flex items-center gap-3">
              <span><span className="kbd">↑↓</span> NAVIGATE</span>
              <span><span className="kbd">↵</span> SELECT</span>
            </div>
            <span>LUMINA COMMAND SEARCH</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
