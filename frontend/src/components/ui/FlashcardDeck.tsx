import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { RotateCw, CheckCircle2, XCircle, Sparkles, Keyboard, RefreshCw } from 'lucide-react'
import { Button } from './button'
import { Badge } from './badge'

export interface FlashcardItem {
  id: string
  question: string
  answer: string
  category?: string
}

interface FlashcardDeckProps {
  cards: FlashcardItem[]
  onComplete?: (masteredCount: number) => void
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({ cards, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set())

  if (!cards || cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
        <Sparkles className="h-6 w-6 text-zinc-400 mb-2" />
        <h4 className="text-base font-semibold text-zinc-950">No Flashcards Available</h4>
        <p className="text-xs text-zinc-500 mt-1">Select a chapter to review active recall concepts.</p>
      </div>
    )
  }

  const currentCard = cards[currentIndex]
  const isFinished = currentIndex >= cards.length

  const handleNext = (mastered: boolean) => {
    if (mastered) {
      setMasteredIds((prev) => new Set(prev).add(currentCard.id))
    }

    setIsFlipped(false)
    setTimeout(() => {
      if (currentIndex + 1 >= cards.length) {
        if (onComplete) onComplete(masteredIds.size + (mastered ? 1 : 0))
      }
      setCurrentIndex((prev) => prev + 1)
    }, 150)
  }

  const handleRestart = () => {
    setCurrentIndex(0)
    setIsFlipped(false)
    setMasteredIds(new Set())
  }

  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-center rounded-3xl border border-zinc-200 bg-white shadow-card max-w-md mx-auto space-y-4 font-sans">
        <div className="h-14 w-14 rounded-2xl bg-zinc-950 text-white flex items-center justify-center text-xl font-bold shadow-sm">
          ✦
        </div>
        <h3 className="text-2xl font-bold text-zinc-950">Recall Session Complete</h3>
        <p className="text-xs text-zinc-500">
          You mastered <span className="font-semibold text-zinc-950">{masteredIds.size}</span> out of {cards.length} cards.
        </p>

        <div className="flex items-center gap-3 pt-2">
          <Button onClick={handleRestart} className="gap-2">
            <RefreshCw className="h-4 w-4" />
            <span>Restart Deck</span>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 font-sans">
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span className="font-semibold text-zinc-950">
          Card {currentIndex + 1} of {cards.length}
        </span>
        <span className="flex items-center gap-1.5 text-[11px] text-zinc-400">
          <Keyboard className="h-3.5 w-3.5" />
          Click card to flip
        </span>
      </div>

      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="cursor-pointer min-h-[280px]"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
          className="w-full min-h-[280px] rounded-3xl border border-zinc-200 bg-white p-8 shadow-card flex flex-col justify-between relative hover:border-zinc-300 hover:shadow-card-hover transition-all"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <Badge variant="secondary" className="bg-zinc-100 text-zinc-900 border-zinc-200">
              {currentCard.category || 'Active Recall Concept'}
            </Badge>
            <span className="text-xs text-zinc-400">
              {isFlipped ? 'Answer' : 'Question'}
            </span>
          </div>

          <div className="py-6 text-center">
            {!isFlipped ? (
              <h3 className="text-xl font-bold text-zinc-950 leading-snug">
                {currentCard.question}
              </h3>
            ) : (
              <div style={{ transform: 'rotateY(180deg)' }}>
                <p className="text-base text-zinc-800 font-medium leading-relaxed">
                  {currentCard.answer}
                </p>
              </div>
            )}
          </div>

          <div className="text-center text-xs text-zinc-400 flex items-center justify-center gap-1.5">
            <RotateCw className="h-3.5 w-3.5" />
            <span>Click to flip</span>
          </div>
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-4 pt-2">
        <Button
          variant="secondary"
          onClick={() => handleNext(false)}
          className="gap-2 border-zinc-200 text-zinc-600 hover:bg-zinc-100"
        >
          <XCircle className="h-4 w-4 text-zinc-400" />
          <span>Needs Review</span>
        </Button>

        <Button
          onClick={() => handleNext(true)}
          className="gap-2"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Mastered</span>
        </Button>
      </div>
    </div>
  )
}
