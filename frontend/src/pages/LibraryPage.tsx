import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, Upload, BookOpen, Filter,
  Clock, BarChart3, ChevronRight,
} from 'lucide-react'
import { getDashboard } from '../api/dashboard'
import type { DashboardCourseCard } from '../types'
import { formatRelativeTime, getDifficultyColor, cn } from '../lib/utils'

const FILTERS = ['All', 'In Progress', 'Completed', 'Not Started']

const diffLabel = (pct: number) => {
  if (pct === 0) return 'Not Started'
  if (pct === 100) return 'Completed'
  return 'In Progress'
}

export default function LibraryPage() {
  const [courses, setCourses]   = useState<DashboardCourseCard[]>([])
  const [filter, setFilter]     = useState('All')
  const [query, setQuery]       = useState('')
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    getDashboard()
      .then(d => setCourses(d.all_courses))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = courses.filter(c => {
    const matchesQuery = c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.description.toLowerCase().includes(query.toLowerCase())
    const status = diffLabel(c.completion_percentage)
    const matchesFilter = filter === 'All' || status === filter
    return matchesQuery && matchesFilter
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-[var(--text-primary)] space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-4 border-b border-[var(--border)]"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--accent)]" />
            <span className="mono-label text-[11px] text-[var(--text-faint)]">KNOWLEDGE REPOSITORY</span>
          </div>
          <h1 className="font-sans text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
            Library
          </h1>
          <p className="font-reading text-sm text-[var(--text-secondary)]">
            Your centralized course collection — {courses.length} {courses.length === 1 ? 'document course' : 'document courses'}
          </p>
        </div>
        <Link to="/workspace" className="btn-primary btn-primary-sm gap-2 shrink-0">
          <Upload className="w-4 h-4 text-black" />
          <span>Add Document</span>
        </Link>
      </motion.div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-faint)]" />
          <input
            id="library-search"
            type="text"
            placeholder="Search courses or topics..."
            className="w-full pl-9 pr-4 py-2 rounded-md bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:border-[var(--border-focus)] outline-none transition-colors"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <Filter className="w-3.5 h-3.5 text-[var(--text-faint)] mr-1" />
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'pill cursor-pointer transition-colors text-[10.5px]',
                filter === f ? 'pill-accent font-semibold' : 'hover:border-[var(--border-strong)]'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-44 rounded-xl skeleton" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bento-card p-16 text-center flex flex-col items-center justify-center space-y-4">
          <BookOpen className="w-10 h-10 text-[var(--text-faint)]" />
          <div className="space-y-1">
            <h3 className="font-sans text-base font-bold text-[var(--text-primary)]">
              {courses.length === 0 ? 'No courses in library' : 'No matching courses found'}
            </h3>
            <p className="font-reading text-xs text-[var(--text-secondary)] max-w-sm">
              {courses.length === 0
                ? 'Upload your first PDF document to build an AI-structured course.'
                : 'Try adjusting your search keywords or active status filter.'}
            </p>
          </div>
          {courses.length === 0 && (
            <Link to="/workspace" className="btn-primary btn-primary-sm gap-2">
              <Upload className="w-4 h-4 text-black" />
              <span>Upload PDF</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((course, i) => (
            <CourseCard key={course.course_id} course={course} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}

function CourseCard({ course, index }: { course: DashboardCourseCard; index: number }) {
  const status = diffLabel(course.completion_percentage)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <Link
        to={`/courses/${course.course_id}`}
        className="bento-card group flex flex-col justify-between p-5 h-full space-y-4 hover:-translate-y-[1px] transition-all cursor-pointer"
      >
        <div className="space-y-3">
          {/* Top Progress Track */}
          <div className="h-1 w-full rounded-full bg-[var(--surface-3)] overflow-hidden">
            <motion.div
              className="h-full bg-[var(--accent)] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${course.completion_percentage}%` }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.03 }}
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-sans text-sm font-bold text-[var(--text-primary)] leading-snug line-clamp-1 group-hover:text-[var(--accent)] transition-colors">
                {course.title}
              </h3>
              <ChevronRight className="w-4 h-4 text-[var(--text-faint)] group-hover:text-[var(--text-primary)] shrink-0 transition-colors" />
            </div>
            <p className="font-reading text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
              {course.description}
            </p>
          </div>
        </div>

        {/* Card Footer Meta */}
        <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between font-mono text-[10.5px]">
          <div className="flex items-center gap-1.5">
            <span className={cn('pill text-[10px]', getDifficultyColor(course.difficulty_level))}>
              {course.difficulty_level}
            </span>
            {status === 'Completed' && (
              <span className="pill pill-success text-[10px]">✓ DONE</span>
            )}
          </div>

          <div className="flex items-center gap-3 text-[var(--text-faint)]">
            {course.quiz_average_score !== null && (
              <span className="flex items-center gap-1">
                <BarChart3 className="w-3 h-3 text-[var(--accent)]" />
                {course.quiz_average_score?.toFixed(0)}%
              </span>
            )}
            {course.last_accessed && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatRelativeTime(course.last_accessed)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
