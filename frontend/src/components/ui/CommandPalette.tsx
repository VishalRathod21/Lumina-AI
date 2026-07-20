import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, BookOpen, ArrowRight, Loader2, Sparkles, Command } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { search } from '../../api/search'
import { SearchResultItem } from '../../types'

interface CommandPaletteProps {
  isOpen: boolean
  onClose: () => void
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResultItem[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        if (isOpen) onClose()
        else {
          setQuery('')
          setResults([])
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setLoading(false)
      return
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true)
        const data = await search(query)
        setResults(data.results || [])
        setSelectedIndex(0)
      } catch (err) {
        console.error('Search failed', err)
      } finally {
        setLoading(false)
      }
    }, 250)

    return () => clearTimeout(timer)
  }, [query])

  const handleSelectResult = (item: SearchResultItem) => {
    onClose()
    if (item.lesson_id) {
      navigate(`/courses/${item.course_id}?lesson=${item.lesson_id}`)
    } else {
      navigate(`/courses/${item.course_id}`)
    }
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-zinc-950/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -10 }}
          transition={{ duration: 0.15 }}
          className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white shadow-modal overflow-hidden font-sans"
        >
          {/* Top Command Input Bar */}
          <div className="p-4 border-b border-zinc-100 flex items-center gap-3">
            <Search className="h-5 w-5 text-zinc-400 shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, lessons, concepts..."
              className="w-full bg-transparent text-zinc-950 placeholder:text-zinc-400 text-sm focus:outline-none font-sans"
            />
            {loading ? (
              <Loader2 className="h-4 w-4 text-zinc-900 animate-spin shrink-0" />
            ) : (
              <button
                onClick={onClose}
                className="font-mono text-[10px] bg-zinc-100 hover:bg-zinc-200 px-2 py-1 rounded-lg text-zinc-600 shrink-0 flex items-center gap-1 transition-colors"
              >
                <Command className="h-3 w-3" /> ESC
              </button>
            )}
          </div>

          {/* Results List */}
          <div className="max-h-96 overflow-y-auto p-2">
            {!query.trim() ? (
              <div className="p-8 text-center text-zinc-500 text-xs space-y-2">
                <Sparkles className="h-5 w-5 text-zinc-400 mx-auto" />
                <p>Type keywords or topics to search your Lumina AI knowledge base.</p>
              </div>
            ) : results.length === 0 && !loading ? (
              <div className="p-8 text-center text-zinc-500 text-xs">
                No matching lessons or courses found for "{query}".
              </div>
            ) : (
              <div className="space-y-1">
                {results.map((item, idx) => {
                  const isSelected = idx === selectedIndex
                  return (
                    <div
                      key={idx}
                      onClick={() => handleSelectResult(item)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`p-3 rounded-xl cursor-pointer flex items-start justify-between gap-3 transition-all ${
                        isSelected ? 'bg-zinc-100 border border-zinc-200/80' : 'hover:bg-zinc-50'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          <BookOpen className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                          <span>{item.course_title}</span>
                          <span>/</span>
                          <span>{item.chapter_title}</span>
                        </div>
                        <h4 className="font-semibold text-zinc-950 text-sm truncate">
                          {item.lesson_title || item.chapter_title}
                        </h4>
                        <p className="text-xs text-zinc-500 line-clamp-1">
                          {item.snippet}
                        </p>
                      </div>

                      <ArrowRight className={`h-4 w-4 shrink-0 mt-2 transition-colors ${isSelected ? 'text-zinc-950' : 'text-zinc-300'}`} />
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer Shortcuts Bar */}
          <div className="p-3 border-t border-zinc-100 bg-zinc-50/80 px-4 flex items-center justify-between text-xs text-zinc-500">
            <span>Lumina AI Command Center</span>
            <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-400">
              <span>↑↓ navigate</span>
              <span>↵ select</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
