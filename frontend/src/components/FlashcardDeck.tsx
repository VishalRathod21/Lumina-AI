import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, X, RotateCw, Layers } from 'lucide-react'
import { getFlashcards, generateFlashcards } from '../api/flashcards'
import type { Flashcard } from '../types'

interface FlashcardDeckProps {
  chapterId: string
  chapterTitle?: string
  onClose: () => void
}

export default function FlashcardDeck({ chapterId, chapterTitle, onClose }: FlashcardDeckProps) {
  const [cards, setCards]         = useState<Flashcard[]>([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  const loadCards = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let fetched = await getFlashcards(chapterId)
      if (!fetched || fetched.length === 0) {
        fetched = await generateFlashcards(chapterId)
      }
      setCards(fetched || [])
      setCurrentIndex(0)
      setIsFlipped(false)
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? e?.message ?? 'Failed to load flashcards.')
    } finally {
      setLoading(false)
    }
  }, [chapterId])

  useEffect(() => {
    loadCards()
  }, [loadCards])

  const nextCard = useCallback(() => {
    if (cards.length === 0) return
    setIsFlipped(false)
    setCurrentIndex(i => (i + 1) % cards.length)
  }, [cards.length])

  const prevCard = useCallback(() => {
    if (cards.length === 0) return
    setIsFlipped(false)
    setCurrentIndex(i => (i - 1 + cards.length) % cards.length)
  }, [cards.length])

  const toggleFlip = useCallback(() => {
    setIsFlipped(f => !f)
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === ' ') {
        e.preventDefault()
        toggleFlip()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        nextCard()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prevCard()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, toggleFlip, nextCard, prevCard])

  const currentCard = cards[currentIndex]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-[0_24px_48px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)] bg-[var(--surface-2)]">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[var(--accent)]" />
            <span className="font-sans text-xs font-bold text-[var(--text-primary)]">
              FLASHCARDS {chapterTitle ? `— ${chapterTitle.toUpperCase()}` : ''}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-[var(--text-faint)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 min-h-[320px] flex flex-col justify-between">
          {loading ? (
            <div className="flex flex-col items-center justify-center my-auto space-y-4 py-12">
              <div className="w-6 h-6 border-2 border-[var(--border)] border-t-[var(--accent)] rounded-full animate-spin" />
              <p className="font-mono text-xs text-[var(--text-faint)]">
                Synthesizing chapter flashcards...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center my-auto space-y-4 text-center py-12">
              <p className="font-reading text-xs text-[var(--error)]">{error}</p>
              <button onClick={loadCards} className="btn-outline btn-primary-sm">
                Try Again
              </button>
            </div>
          ) : cards.length === 0 ? (
            <div className="text-center py-12 font-mono text-xs text-[var(--text-faint)]">
              No flashcards generated for this chapter.
            </div>
          ) : (
            <>
              {/* Top Bar: Difficulty & Keyboard Hint */}
              <div className="flex items-center justify-between mb-4">
                <span className="pill pill-accent text-[10px] uppercase font-mono">
                  {currentCard?.difficulty || 'medium'}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-faint)]">
                  PRESS <span className="kbd">SPACE</span> TO FLIP · <span className="kbd">←</span> <span className="kbd">→</span> TO NAVIGATE
                </span>
              </div>

              {/* 3D Flip Card Container */}
              <div
                onClick={toggleFlip}
                className="w-full min-h-[200px] cursor-pointer perspective-1000 flex items-center justify-center p-6 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl relative hover:border-[var(--border-strong)] transition-colors group"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isFlipped ? 'back' : 'front'}
                    initial={{ rotateY: isFlipped ? -90 : 90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: isFlipped ? 90 : -90, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="w-full text-center space-y-3"
                  >
                    <span className="mono-label text-[9px] text-[var(--text-faint)] block">
                      {isFlipped ? 'ANSWER / EXPLANATION' : 'QUESTION / CONCEPT'}
                    </span>
                    <p
                      className={`font-sans ${
                        isFlipped
                          ? 'text-sm sm:text-base font-medium text-[var(--text-primary)] font-reading leading-relaxed'
                          : 'text-base sm:text-xl font-semibold text-[var(--text-primary)] tracking-tight'
                      }`}
                    >
                      {isFlipped ? currentCard?.back : currentCard?.front}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="absolute bottom-3 right-3 flex items-center gap-1 font-mono text-[10px] text-[var(--text-faint)] opacity-60 group-hover:opacity-100 transition-opacity">
                  <RotateCw className="w-3 h-3" />
                  <span>Click to flip</span>
                </div>
              </div>

              {/* Bottom Controls & Progress */}
              <div className="mt-6 space-y-3">
                {/* Thin Accent Progress Bar */}
                <div className="h-1 rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] rounded-full transition-all duration-300"
                    style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={prevCard}
                    className="btn-ghost p-2 rounded-md hover:bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {currentIndex + 1} / {cards.length}
                  </span>

                  <button
                    onClick={nextCard}
                    className="btn-ghost p-2 rounded-md hover:bg-[var(--surface-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
