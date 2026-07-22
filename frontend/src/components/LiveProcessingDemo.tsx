import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FileText, ArrowRight } from 'lucide-react'

const DEMO_PAIRS = [
  {
    filename: 'attention-is-all-you-need.pdf',
    chapters: 5,
    lessons: 28,
    tutors: 1,
  },
  {
    filename: 'quantum-computing-lecture-notes.pdf',
    chapters: 8,
    lessons: 42,
    tutors: 1,
  },
  {
    filename: 'distributed-systems-design.pdf',
    chapters: 6,
    lessons: 36,
    tutors: 1,
  },
  {
    filename: 'biochemistry-molecular-pathways.pdf',
    chapters: 7,
    lessons: 39,
    tutors: 1,
  },
]

export default function LiveProcessingDemo() {
  const [index, setIndex] = useState(0)
  const [typedChars, setTypedChars] = useState(0)
  const [showArrow, setShowArrow] = useState(false)
  const [showResult, setShowResult] = useState(false)

  const current = DEMO_PAIRS[index]

  useEffect(() => {
    // Reset state for new pair
    setTypedChars(0)
    setShowArrow(false)
    setShowResult(false)

    const targetLength = current.filename.length
    let timer: ReturnType<typeof setTimeout>

    // Type character by character
    const typeNext = (charIdx: number) => {
      if (charIdx <= targetLength) {
        setTypedChars(charIdx)
        timer = setTimeout(() => typeNext(charIdx + 1), 35)
      } else {
        // Typing done, show arrow
        timer = setTimeout(() => {
          setShowArrow(true)
          // Show result
          timer = setTimeout(() => {
            setShowResult(true)
            // Next pair after delay
            timer = setTimeout(() => {
              setIndex((prev) => (prev + 1) % DEMO_PAIRS.length)
            }, 3000)
          }, 300)
        }, 200)
      }
    }

    typeNext(0)

    return () => clearTimeout(timer)
  }, [index])

  return (
    <div className="w-full max-w-2xl mx-auto py-10">
      <div className="bento-card relative overflow-hidden bg-[var(--surface)] border border-[var(--border)] p-6">
        <div className="flex items-center justify-between mb-4 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
            <span className="mono-label text-[11px] text-[var(--text-faint)]">LIVE PDF PARSER</span>
          </div>
          <span className="mono-label text-[11px] text-[var(--text-faint)]">STAGE: STRUCTURING</span>
        </div>

        <div className="font-mono text-xs sm:text-sm min-h-[48px] flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            <FileText className="w-4 h-4 text-[var(--text-faint)] shrink-0" />
            <span>{current.filename.slice(0, typedChars)}</span>
            {typedChars < current.filename.length && (
              <span className="w-1.5 h-4 bg-[var(--accent)] inline-block animate-pulse" />
            )}
          </div>

          {showArrow && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ArrowRight className="w-4 h-4 text-[var(--text-faint)] shrink-0" />
            </motion.div>
          )}

          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="text-[var(--text-primary)] font-medium flex items-center gap-1.5 flex-wrap"
            >
              <span className="text-[var(--accent)] font-semibold">{current.chapters}</span>
              <span className="text-[var(--text-secondary)]">chapters</span>
              <span className="text-[var(--text-faint)]">·</span>
              <span className="text-[var(--accent)] font-semibold">{current.lessons}</span>
              <span className="text-[var(--text-secondary)]">lessons</span>
              <span className="text-[var(--text-faint)]">·</span>
              <span className="text-[var(--accent)] font-semibold">{current.tutors}</span>
              <span className="text-[var(--text-secondary)]">tutor ready</span>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
