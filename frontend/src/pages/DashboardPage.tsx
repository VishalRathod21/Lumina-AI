import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, BookOpen, Clock, Target, Flame, Upload, TrendingUp, Plus
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { getDashboard } from '../api/dashboard'
import type { DashboardResponse } from '../types'
import { formatRelativeTime, formatDuration } from '../lib/utils'

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const stats = data?.stats

  const statItems = [
    { label: 'COURSES CREATED', value: stats?.total_courses ?? 0, icon: BookOpen },
    { label: 'LESSONS COMPLETED', value: stats?.total_lessons_completed ?? 0, icon: Target },
    { label: 'TIME INVESTED', value: stats ? formatDuration(stats.total_time_spent_hours) : '0h', icon: Clock },
    { label: 'DAY STREAK', value: stats?.current_streak_days ?? 0, icon: Flame },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-[var(--text-primary)] space-y-10">
      {/* Header Greeting */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-1"
      >
        <h1 className="font-sans text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-[var(--text-primary)]">
          {greeting}, {user?.name?.split(' ')[0] ?? 'Scholar'}
        </h1>
        <p className="font-reading text-sm text-[var(--text-secondary)]">
          Here is your personal document course overview and recent learning progress.
        </p>
      </motion.div>

      {/* 4 Stat Tiles */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {statItems.map((st, i) => {
          const Icon = st.icon
          return (
            <div key={i} className="bento-card p-5 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="mono-label text-[10.5px] text-[var(--text-faint)]">
                  {st.label}
                </span>
                <Icon className="w-4 h-4 text-[var(--text-faint)]" />
              </div>
              <div className="font-sans text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
                {loading ? <span className="skeleton inline-block w-12 h-8 rounded" /> : st.value}
              </div>
            </div>
          )
        })}
      </motion.div>

      {/* Main Content Layout: Course List + Sidebar Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course List (2 cols) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-2 space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <h2 className="font-sans font-bold text-base text-[var(--text-primary)]">
              Continue Learning
            </h2>
            <Link
              to="/library"
              className="font-mono text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
            >
              <span>View all courses</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 rounded-xl skeleton" />
              ))}
            </div>
          ) : data?.recent_courses?.length === 0 ? (
            <div className="bento-card p-12 text-center flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-[var(--text-faint)]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-sans font-semibold text-base text-[var(--text-primary)]">
                  No active courses
                </h3>
                <p className="font-reading text-xs text-[var(--text-secondary)] max-w-sm">
                  Upload a PDF document to generate your first interactive course.
                </p>
              </div>
              <Link to="/workspace" className="btn-primary btn-primary-sm gap-2">
                <Plus className="w-4 h-4 text-black" />
                <span>Upload PDF</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {(data?.recent_courses ?? []).map((course, i) => (
                <motion.div
                  key={course.course_id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  onClick={() => navigate(`/courses/${course.course_id}`)}
                  className="bento-card p-4 flex items-center justify-between gap-4 cursor-pointer transition-all duration-150 hover:-translate-y-[1px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] shrink-0" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="font-sans text-sm font-semibold text-[var(--text-primary)] truncate">
                        {course.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="pill text-[10px]">
                          {course.difficulty_level}
                        </span>
                        {course.last_accessed && (
                          <span className="font-mono text-[11px] text-[var(--text-faint)]">
                            {formatRelativeTime(course.last_accessed)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right space-y-1">
                      <span className="font-mono text-xs font-semibold text-[var(--text-primary)] block">
                        {course.completion_percentage}%
                      </span>
                      <div className="w-24 h-1 rounded-full bg-[var(--surface-3)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--accent)] rounded-full transition-all duration-500"
                          style={{ width: `${course.completion_percentage}%` }}
                        />
                      </div>
                    </div>

                    <ArrowRight className="w-4 h-4 text-[var(--text-faint)] group-hover:text-[var(--text-primary)] transition-colors" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Sidebar Cards */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
          {/* Primary Upload CTA Card */}
          <Link to="/workspace" className="block group">
            <div className="bento-card p-5 bg-[var(--accent-dim)] border border-[var(--border-focus)] transition-all duration-200 hover:border-[var(--accent)] space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-[var(--surface)] border border-[var(--border-focus)] flex items-center justify-center">
                  <Upload className="w-4 h-4 text-[var(--accent)]" />
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--accent)] group-hover:translate-x-1 transition-transform" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-[var(--text-primary)] mb-1">
                  Upload Document
                </h3>
                <p className="font-reading text-xs text-[var(--text-secondary)]">
                  Turn any PDF into a structured course with grounded tutor support.
                </p>
              </div>
            </div>
          </Link>

          {/* AI Intelligence Summary Card */}
          <div className="bento-card p-5 space-y-3 bg-[var(--surface)]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              <span className="mono-label text-[11px] text-[var(--text-faint)]">
                LEARNING INTELLIGENCE
              </span>
            </div>
            <p className="font-reading text-xs text-[var(--text-secondary)] leading-relaxed">
              {stats?.average_quiz_score !== null && stats?.average_quiz_score !== undefined
                ? `Your quiz recall average is ${stats.average_quiz_score.toFixed(0)}%. Complete memory practice to target weak chapters.`
                : 'Complete your first quiz module to unlock personalized learning retention insights.'}
            </p>
            {stats?.average_quiz_score !== null && (
              <Link
                to="/analytics"
                className="font-mono text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1 pt-1"
              >
                <TrendingUp className="w-3 h-3" />
                <span>View analytics breakdown</span>
              </Link>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
