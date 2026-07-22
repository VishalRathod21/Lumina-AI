import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  TrendingUp, BookOpen, Clock, Target, Award, Zap, ArrowRight,
} from 'lucide-react'
import { getDashboard } from '../api/dashboard'
import type { DashboardStats } from '../types'
import { formatDuration } from '../lib/utils'

function Ring({ value, max, color, label, sub }: {
  value: number; max: number; color: string; label: string; sub: string
}) {
  const pct = Math.min(value / max, 1)
  const r = 38
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - pct)

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
          <motion.circle
            cx="50" cy="50" r={r}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-sans text-xl font-bold text-[var(--text-primary)]">{value}</span>
          <span className="font-mono text-[9px] text-[var(--text-faint)] uppercase">{sub}</span>
        </div>
      </div>
      <span className="mono-label text-[10.5px] text-[var(--text-secondary)]">{label}</span>
    </div>
  )
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboard()
      .then(d => { setStats(d.stats); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const insights = [
    {
      icon: BookOpen,
      title: 'Total Courses',
      value: stats?.total_courses ?? 0,
      desc: 'Documents structured into interactive curricula',
    },
    {
      icon: Target,
      title: 'Lessons Completed',
      value: stats?.total_lessons_completed ?? 0,
      desc: 'Individual modules finished across all courses',
    },
    {
      icon: Clock,
      title: 'Time Invested',
      value: stats ? formatDuration(stats.total_time_spent_hours) : '—',
      desc: 'Total active reading and tutoring time',
    },
    {
      icon: Zap,
      title: 'Day Streak',
      value: stats?.current_streak_days ?? 0,
      desc: 'Consecutive days actively learning',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-[var(--text-primary)] space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-1 pb-4 border-b border-[var(--border)]"
      >
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[var(--accent)]" />
          <span className="mono-label text-[11px] text-[var(--text-faint)]">PERFORMANCE INSIGHTS</span>
        </div>
        <h1 className="font-sans text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
          Learning Intelligence
        </h1>
        <p className="font-reading text-sm text-[var(--text-secondary)]">
          Real-time metrics tracking your comprehension, completion, and recall consistency.
        </p>
      </motion.div>

      {/* Circular Progress Rings */}
      {!loading && stats && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="bento-card p-8 flex flex-wrap items-center justify-around gap-8 bg-[var(--surface)] border border-[var(--border)]"
        >
          <Ring value={stats.total_courses} max={20} color="#FAFAFA" label="Courses" sub="total" />
          <Ring value={stats.total_lessons_completed} max={100} color="#FF5A3C" label="Lessons" sub="done" />
          <Ring value={stats.current_streak_days} max={30} color="#8A8A8A" label="Streak" sub="days" />
          {stats.average_quiz_score !== null && (
            <Ring value={Math.round(stats.average_quiz_score)} max={100} color="#3FB950" label="Quiz Avg" sub="score" />
          )}
        </motion.div>
      )}

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.map((item, i) => {
          const Icon = item.icon
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 + i * 0.05 }}
              className="bento-card p-5 space-y-3 bg-[var(--surface)] border border-[var(--border)] flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="mono-label text-[10px] text-[var(--text-faint)]">{item.title}</span>
                <Icon className="w-4 h-4 text-[var(--text-faint)]" />
              </div>
              <div>
                <div className="font-sans text-3xl font-extrabold text-[var(--text-primary)] mb-1">
                  {item.value}
                </div>
                <p className="font-reading text-xs text-[var(--text-secondary)]">
                  {item.desc}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* AI Recommendation Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="bento-card p-6 bg-[var(--surface)] border border-[var(--border-strong)] space-y-4"
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
          <span className="mono-label text-[11px] text-[var(--text-faint)]">RECOMMENDATION</span>
        </div>

        <div className="space-y-2">
          <h3 className="font-sans font-bold text-base text-[var(--text-primary)]">
            AI Learning Coach Advice
          </h3>
          {stats ? (
            <p className="font-reading text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              {stats.total_courses === 0
                ? "You haven't uploaded any documents yet. Upload a PDF in the workspace to launch your first AI course."
                : stats.total_lessons_completed === 0
                ? "You have courses in your library but no lessons completed. Select a course to start learning."
                : stats.average_quiz_score === null
                ? "Take a quiz after completing each chapter to measure your recall and uncover weak topics."
                : stats.average_quiz_score < 70
                ? `Your current quiz average is ${stats.average_quiz_score?.toFixed(0)}%. Focus on practicing chapters with lower scores in the Memory engine.`
                : `Outstanding work! Your quiz average is ${stats.average_quiz_score?.toFixed(0)}%. Keep up your streak to build long-term mastery.`
              }
            </p>
          ) : (
            <div className="h-4 skeleton w-2/3 rounded" />
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Link to="/memory" className="btn-primary btn-primary-sm gap-2">
            <Award className="w-4 h-4 text-black" />
            <span>Practice Memory</span>
          </Link>
          <Link to="/library" className="btn-outline btn-primary-sm gap-1">
            <span>View Courses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
