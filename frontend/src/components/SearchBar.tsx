import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Loader2, BookOpen, FileText, X } from 'lucide-react'
import { search } from '../api/search'
import { SearchResultItem } from '../types'

export default function SearchBar() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResultItem[]>([])
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // ⌘K / Ctrl+K keyboard shortcut to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Debounce search effect (400ms)
  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      setLoading(false)
      setIsOpen(false)
      return
    }

    setLoading(true)
    setIsOpen(true)

    const timer = setTimeout(async () => {
      try {
        const res = await search(trimmed)
        setResults(res.results || [])
      } catch (err) {
        console.error('Search failed:', err)
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 400)

    return () => clearTimeout(timer)
  }, [query])

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectResult = (item: SearchResultItem) => {
    setIsOpen(false)
    setQuery('')
    const targetUrl = item.lesson_id
      ? `/courses/${item.course_id}?lesson=${item.lesson_id}`
      : `/courses/${item.course_id}?chapter=${item.chapter_id}`
    navigate(targetUrl)
  }

  return (
    <div ref={dropdownRef} className="relative w-full max-w-md font-sans">
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <Search className="absolute left-3.5 h-4 w-4 text-zinc-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search lessons, topics, concepts..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
          className="w-full h-10 pl-10 pr-12 text-xs sm:text-sm bg-zinc-50 border border-zinc-200 rounded-2xl text-zinc-950 placeholder:text-zinc-400 transition-all duration-200 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-950 focus:border-transparent"
        />
        {query ? (
          <button
            onClick={() => {
              setQuery('')
              setResults([])
              setIsOpen(false)
            }}
            className="absolute right-3 p-1 rounded-md text-zinc-400 hover:text-zinc-950 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="absolute right-3 hidden sm:inline-flex items-center gap-0.5 rounded-md border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-400 select-none shadow-subtle">
            ⌘K
          </kbd>
        )}
      </div>

      {/* Results Dropdown Panel */}
      {isOpen && (
        <div className="absolute top-12 left-0 right-0 z-50 bg-white rounded-2xl shadow-modal border border-zinc-200 overflow-hidden max-h-96 flex flex-col transition-all text-zinc-950">
          {loading ? (
            <div className="p-6 flex items-center justify-center gap-2 text-xs text-zinc-400">
              <Loader2 className="h-4 w-4 animate-spin text-zinc-950" />
              <span>Searching knowledge graph...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-400">
              No matching lessons found for "{query}".
            </div>
          ) : (
            <div className="overflow-y-auto p-2 space-y-1">
              {results.map((item, idx) => {
                const isLesson = item.type === 'lesson'
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectResult(item)}
                    className="w-full flex items-start gap-3 p-3 rounded-xl text-left hover:bg-zinc-50 transition-colors group"
                  >
                    <div className="p-2 rounded-lg mt-0.5 shrink-0 bg-zinc-100 text-zinc-950 border border-zinc-200">
                      {isLesson ? <FileText className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-xs sm:text-sm text-zinc-950 truncate group-hover:text-zinc-950 transition-colors font-sans">
                          {item.lesson_title || item.chapter_title}
                        </h4>
                        <span className="text-[10px] uppercase font-mono tracking-wider text-zinc-500 shrink-0 bg-zinc-100 px-2 py-0.5 rounded-full">
                          {item.course_title}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed font-sans font-normal">
                        {item.snippet}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
