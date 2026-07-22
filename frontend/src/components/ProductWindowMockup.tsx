import { motion } from 'framer-motion'
import { Sparkles, CheckCircle2, Circle, MessageSquare } from 'lucide-react'

export default function ProductWindowMockup() {
  const chapters = [
    { title: '01. Neural Architecture & Backprop', progress: 100, status: 'complete' },
    { title: '02. Attention Mechanisms & Transformers', progress: 65, status: 'active' },
    { title: '03. Optimization & Learning Rates', progress: 0, status: 'upcoming' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotateY: 0, rotateX: 0 }}
      animate={{ opacity: 1, y: 0, rotateY: -6, rotateX: 2 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="w-full rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] shadow-[0_40px_100px_rgba(0,0,0,0.7)] sm:[transform-style:preserve-3d]"
      style={{
        transformPerspective: 1200,
      }}
    >
      {/* Titlebar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--surface-2)]">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[var(--text-faint)] opacity-60" />
          <div className="w-2.5 h-2.5 rounded-full bg-[var(--text-faint)] opacity-40" />
          <div className="w-2.5 h-2.5 rounded-full bg-[var(--text-faint)] opacity-20" />
        </div>
        <div className="font-mono text-[10.5px] text-[var(--text-faint)] tracking-wide flex items-center gap-1.5">
          <span className="text-[var(--accent)] font-semibold">https://</span>
          <span>lumina.app/courses/deep-learning-foundations</span>
        </div>
        <div className="w-8" />
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">
        {/* Course Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
          <div>
            <div className="mono-label text-[10px] text-[var(--text-faint)] mb-0.5">ACTIVE COURSE</div>
            <h4 className="font-sans font-bold text-sm text-[var(--text-primary)]">
              Deep Learning Foundations
            </h4>
          </div>
          <span className="pill pill-accent text-[10px]">
            <Sparkles className="w-3 h-3 text-[var(--accent)]" /> 34 Lessons
          </span>
        </div>

        {/* Chapters */}
        <div className="space-y-2.5">
          {chapters.map((ch, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg border transition-colors flex items-center justify-between gap-3 ${
                ch.status === 'active'
                  ? 'border-[var(--border-strong)] bg-[var(--surface-2)]'
                  : 'border-[var(--border)] bg-[var(--surface)]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                {ch.status === 'complete' ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                ) : (
                  <Circle className={`w-4 h-4 shrink-0 ${ch.status === 'active' ? 'text-[var(--accent)]' : 'text-[var(--text-faint)]'}`} />
                )}
                <span className={`font-sans text-xs font-medium truncate ${ch.status === 'upcoming' ? 'text-[var(--text-faint)]' : 'text-[var(--text-primary)]'}`}>
                  {ch.title}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="w-16 h-1 rounded-full bg-[var(--surface-3)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] rounded-full"
                    style={{ width: `${ch.progress}%` }}
                  />
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)] w-8 text-right">
                  {ch.progress}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Chat prompt preview bar */}
        <div className="pt-2">
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-2)]">
            <div className="w-5 h-5 rounded bg-[var(--surface-3)] border border-[var(--border)] flex items-center justify-center shrink-0">
              <MessageSquare className="w-3 h-3 text-[var(--accent)]" />
            </div>
            <span className="font-mono text-[11.5px] text-[var(--text-faint)] truncate">
              Ask the grounded tutor about Chapter 2 attention vectors…
            </span>
            <span className="kbd ml-auto shrink-0">↵</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
