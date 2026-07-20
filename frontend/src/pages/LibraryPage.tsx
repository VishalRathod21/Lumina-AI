import { useState, useEffect } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  Search,
  Filter,
  Plus,
  Sparkles,
  Grid,
  List,
  ArrowUpDown,
  CheckSquare,
  Square,
  Eye,
  Play,
  Layers,
  Clock,
  X,
  Bookmark,
  FileDown
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { getDashboard } from '../api/dashboard'
import { DashboardCourseCard } from '../types'
import { LoadingState } from '../components/ui/LoadingState'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'
import { Card } from '../components/ui/card'
import { Progress } from '../components/ui/progress'

interface LayoutContext {
  onUploadClick: () => void
}

type ViewMode = 'grid' | 'list'
type SortOption = 'recent' | 'created' | 'progress' | 'title'

export default function LibraryPage() {
  const { onUploadClick } = useOutletContext<LayoutContext>()
  const [courses, setCourses] = useState<DashboardCourseCard[]>([])
  const [loading, setLoading] = useState(true)

  // Filters, Search & View Controls
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'in_progress' | 'completed'>('all')
  const [levelFilter, setLevelFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<SortOption>('recent')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  // Selection for Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  // Quick Preview Modal State
  const [previewCourse, setPreviewCourse] = useState<DashboardCourseCard | null>(null)

  const fetchLibrary = async () => {
    try {
      setLoading(true)
      const res = await getDashboard()
      setCourses(res.all_courses || [])
    } catch (err) {
      console.error('Failed to load course library:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLibrary()
  }, [])

  // Filtering Logic
  const filtered = courses.filter((c) => {
    const titleMatch = c.title.toLowerCase().includes(query.toLowerCase())
    const descMatch = c.description.toLowerCase().includes(query.toLowerCase())
    const matchesQuery = titleMatch || descMatch

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'in_progress' && (c.completion_percentage || 0) < 100) ||
      (statusFilter === 'completed' && (c.completion_percentage || 0) === 100)

    const matchesLevel =
      levelFilter === 'all' || (c.difficulty_level || 'Intermediate').toLowerCase() === levelFilter.toLowerCase()

    return matchesQuery && matchesStatus && matchesLevel
  })

  // Sorting Logic
  const sortedCourses = [...filtered].sort((a, b) => {
    if (sortBy === 'progress') {
      return (b.completion_percentage || 0) - (a.completion_percentage || 0)
    }
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title)
    }
    if (sortBy === 'created') {
      return new Date((b as any).created_at || '').getTime() - new Date((a as any).created_at || '').getTime()
    }
    // Default: 'recent'
    return new Date((b as any).updated_at || (b as any).created_at || '').getTime() - new Date((a as any).updated_at || (a as any).created_at || '').getTime()
  })

  // Bulk Selection Handlers
  const toggleSelectCourse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === sortedCourses.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(sortedCourses.map((c) => c.course_id))
    }
  }

  return (
    <div className="space-y-8 font-sans text-xs">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-200/80 pb-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1 bg-zinc-100 text-zinc-900 border-zinc-200">
              <Sparkles className="h-3 w-3" />
              <span>Knowledge Base Repository</span>
            </Badge>
            <span className="text-zinc-400">•</span>
            <span className="text-xs font-mono text-zinc-500">{courses.length} Courses Synthesized</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 flex items-center gap-3">
            <span>Knowledge Library</span>
          </h1>

          <p className="text-xs sm:text-sm text-zinc-500 max-w-2xl leading-relaxed font-normal">
            Browse, search, and manage all your synthesized AI masterclasses, active recall decks, and chapter syllabi.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Button onClick={onUploadClick} size="default" className="gap-2 font-semibold shadow-subtle">
            <Plus className="h-4 w-4" />
            <span>Synthesize New PDF</span>
          </Button>
        </div>
      </div>

      {/* 2. Control Toolbar (Search, Filter, Sort, Grid/List Toggle) */}
      <Card className="p-4 space-y-4 shadow-subtle bg-white">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          
          {/* Search Input */}
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, topic, or key concept..."
              className="pl-10 h-9 text-xs"
            />
          </div>

          {/* Filter Pills & Controls */}
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
            
            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl text-xs">
              {(['all', 'in_progress', 'completed'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1 rounded-lg font-medium capitalize transition-all ${
                    statusFilter === st
                      ? 'bg-white text-zinc-950 font-semibold shadow-subtle'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Level Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <Filter className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="h-9 px-3 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 text-xs font-medium focus:outline-none focus:border-zinc-400"
              >
                <option value="all">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 text-xs">
              <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-9 px-3 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-900 text-xs font-medium focus:outline-none focus:border-zinc-400"
              >
                <option value="recent">Recently Opened</option>
                <option value="created">Date Created</option>
                <option value="progress">Completion %</option>
                <option value="title">Title A-Z</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'grid' ? 'bg-white text-zinc-950 shadow-subtle' : 'text-zinc-400 hover:text-zinc-950'
                }`}
                title="Grid View"
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'list' ? 'bg-white text-zinc-950 shadow-subtle' : 'text-zinc-400 hover:text-zinc-950'
                }`}
                title="List View"
              >
                <List className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>
      </Card>

      {/* 3. Bulk Actions Floating Bar (Visible when courses selected) */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="p-3.5 rounded-2xl bg-zinc-950 text-white shadow-modal flex items-center justify-between gap-4 font-sans text-xs"
          >
            <div className="flex items-center gap-3">
              <button onClick={toggleSelectAll} className="flex items-center gap-2 font-semibold text-zinc-300 hover:text-white">
                <CheckSquare className="h-4 w-4 text-emerald-400" />
                <span>{selectedIds.length} Selected</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" className="gap-1.5 text-xs bg-white/10 text-white border-white/20 hover:bg-white/20">
                <FileDown className="h-3.5 w-3.5" />
                <span>Export PDF</span>
              </Button>
              <Button size="sm" variant="secondary" className="gap-1.5 text-xs bg-white/10 text-white border-white/20 hover:bg-white/20">
                <Bookmark className="h-3.5 w-3.5" />
                <span>Pin</span>
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedIds([])}
                className="text-zinc-400 hover:text-white"
              >
                Clear
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Course Grid or List Display */}
      {loading ? (
        <LoadingState message="Fetching course library..." />
      ) : sortedCourses.length === 0 ? (
        <EmptyState
          title="No Knowledge Bases Found"
          description={
            query
              ? `No courses matched your query "${query}".`
              : "Your knowledge library is currently empty. Upload your first PDF to generate an interactive masterclass."
          }
          actionLabel="Synthesize PDF Document"
          onAction={onUploadClick}
        />
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedCourses.map((course) => {
            const isSelected = selectedIds.includes(course.course_id)
            const progress = course.completion_percentage || 0

            return (
              <Card
                key={course.course_id}
                className={`p-6 flex flex-col justify-between border transition-all duration-200 relative group ${
                  isSelected ? 'border-zinc-950 bg-zinc-50/80 shadow-modal' : 'border-zinc-200/80 bg-white hover:border-zinc-300 hover:shadow-card-hover'
                }`}
              >
                <div className="space-y-4">
                  {/* Card Header & Checkbox */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="bg-zinc-100 text-zinc-900 border-zinc-200 font-medium">
                        {(course as any).topic || 'AI Synthesis'}
                      </Badge>
                      <Badge variant="outline" className="text-zinc-500 font-normal">
                        {course.difficulty_level || 'Intermediate'}
                      </Badge>
                    </div>

                    <button
                      onClick={(e) => toggleSelectCourse(course.course_id, e)}
                      className="text-zinc-400 hover:text-zinc-950 p-1"
                    >
                      {isSelected ? <CheckSquare className="h-4 w-4 text-zinc-950" /> : <Square className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Course Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-zinc-950 tracking-tight line-clamp-2 leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                      {course.description || 'Synthesized masterclass with structured markdown chapters and active recall tools.'}
                    </p>
                  </div>
                </div>

                {/* Card Footer Info */}
                <div className="space-y-4 pt-4 mt-4 border-t border-zinc-100">
                  <div className="flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-zinc-400" />
                      {(course as any).total_chapters || (course as any).module_count || 4} Modules
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-zinc-400" />
                      {(course as any).estimated_hours || 2}h Est.
                    </span>
                  </div>

                  {/* Progress Meter */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[11px] font-semibold">
                      <span className="text-zinc-500">Progress</span>
                      <span className="text-zinc-950 font-mono">{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-1.5" />
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewCourse(course)}
                      className="gap-1.5 text-xs text-zinc-600 hover:text-zinc-950"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </Button>

                    <Link to={`/courses/${course.course_id}`}>
                      <Button size="sm" className="gap-1.5 font-semibold text-xs shadow-subtle">
                        <Play className="h-3.5 w-3.5 fill-white" />
                        <span>Resume</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="space-y-3">
          {sortedCourses.map((course) => {
            const isSelected = selectedIds.includes(course.course_id)
            const progress = course.completion_percentage || 0

            return (
              <Card
                key={course.course_id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border transition-all ${
                  isSelected ? 'border-zinc-950 bg-zinc-50' : 'border-zinc-200/80 bg-white hover:border-zinc-300'
                }`}
              >
                <div className="flex items-center gap-4 truncate">
                  <button
                    onClick={(e) => toggleSelectCourse(course.course_id, e)}
                    className="text-zinc-400 hover:text-zinc-950 shrink-0"
                  >
                    {isSelected ? <CheckSquare className="h-4 w-4 text-zinc-950" /> : <Square className="h-4 w-4" />}
                  </button>

                  <div className="space-y-1 truncate">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-sm text-zinc-950 truncate">{course.title}</h3>
                      <Badge variant="secondary" className="text-[10px] bg-zinc-100 border-zinc-200">
                        {(course as any).topic || 'AI Course'}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-500 truncate max-w-xl">{course.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-zinc-100">
                  <div className="w-28 space-y-1 text-right font-mono text-[11px]">
                    <div className="text-zinc-950 font-bold">{progress}% Complete</div>
                    <Progress value={progress} className="h-1" />
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setPreviewCourse(course)}
                      className="text-xs text-zinc-600"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Link to={`/courses/${course.course_id}`}>
                      <Button size="sm" className="gap-1 font-semibold text-xs">
                        <Play className="h-3.5 w-3.5 fill-white" />
                        <span>Resume</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* 5. Quick Course Preview Modal */}
      <AnimatePresence>
        {previewCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-modal space-y-6 text-xs"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{(previewCourse as any).topic || 'Masterclass'}</Badge>
                    <Badge variant="outline">{previewCourse.difficulty_level || 'Intermediate'}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-zinc-950">{previewCourse.title}</h3>
                </div>

                <button
                  onClick={() => setPreviewCourse(null)}
                  className="p-1.5 rounded-xl text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Course Description & Stats */}
              <div className="space-y-4">
                <p className="text-xs text-zinc-600 leading-relaxed bg-zinc-50 p-4 rounded-2xl border border-zinc-200/80">
                  {previewCourse.description}
                </p>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-2xl border border-zinc-200 bg-white">
                    <div className="text-base font-black text-zinc-950">{(previewCourse as any).total_chapters || (previewCourse as any).module_count || 4}</div>
                    <div className="text-[10px] text-zinc-500 font-mono">Chapters</div>
                  </div>
                  <div className="p-3 rounded-2xl border border-zinc-200 bg-white">
                    <div className="text-base font-black text-zinc-950">12</div>
                    <div className="text-[10px] text-zinc-500 font-mono">Flashcards</div>
                  </div>
                  <div className="p-3 rounded-2xl border border-zinc-200 bg-white">
                    <div className="text-base font-black text-zinc-950">{previewCourse.completion_percentage || 0}%</div>
                    <div className="text-[10px] text-zinc-500 font-mono">Completed</div>
                  </div>
                </div>
              </div>

              {/* Sample Syllabus Preview */}
              <div className="space-y-2">
                <span className="font-bold text-zinc-950">Syllabus Breakdown:</span>
                <div className="space-y-1.5">
                  {[
                    { title: 'Module 1: Fundamental Principles & Core Formula Derivation', duration: '15m' },
                    { title: 'Module 2: Architectural Components & Vector Projections', duration: '20m' },
                    { title: 'Module 3: Active Recall Quiz & Key Takeaways', duration: '10m' }
                  ].map((m, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200/80 flex justify-between text-[11px]">
                      <span className="font-medium text-zinc-900">{m.title}</span>
                      <span className="font-mono text-zinc-400">{m.duration}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-100">
                <Button variant="ghost" onClick={() => setPreviewCourse(null)}>
                  Close
                </Button>
                <Link to={`/courses/${previewCourse.course_id}`}>
                  <Button className="gap-2 font-semibold">
                    <Play className="h-4 w-4 fill-white" />
                    <span>Open Masterclass Workspace</span>
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  )
}
