import React, { useState, useEffect } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Plus,
  Play,
  Flame,
  Search,
  Sparkles,
  ArrowRight,
  Bookmark,
  Brain,
  UploadCloud,
  Activity,
  ChevronRight,
  Target,
  Award,
  Layers
} from 'lucide-react'
import { getDashboard } from '../api/dashboard'
import { DashboardResponse, DashboardCourseCard } from '../types'
import { useAuthStore } from '../store/authStore'
import { CourseCard } from '../components/ui/CourseCard'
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

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { onUploadClick } = useOutletContext<LayoutContext>()
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<'all' | 'in_progress' | 'completed'>('all')
  
  // Pinned courses state (persisted locally)
  const [pinnedCourseIds, setPinnedCourseIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('lumina_pinned_courses')
    return saved ? JSON.parse(saved) : []
  })

  const fetchDashboard = async () => {
    try {
      setLoading(true)
      const res = await getDashboard()
      setData(res)
    } catch (err) {
      console.error('Failed to load workspace telemetry:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const togglePin = (courseId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setPinnedCourseIds((prev) => {
      const next = prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
      localStorage.setItem('lumina_pinned_courses', JSON.stringify(next))
      return next
    })
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const getFormattedDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    })
  }

  const courses: DashboardCourseCard[] = data?.all_courses || []
  const continueCourse: DashboardCourseCard | null = data?.recent_courses?.[0] || (courses.length > 0 ? courses[0] : null)

  const pinnedCourses = courses.filter((c) => pinnedCourseIds.includes(c.course_id || (c as any).id))
  
  const filteredCourses = courses.filter((c: DashboardCourseCard) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())

    if (!matchesSearch) return false

    if (activeFilter === 'in_progress') return (c.completion_percentage || 0) < 100
    if (activeFilter === 'completed') return (c.completion_percentage || 0) === 100
    return true
  })

  // Simulated activity feed
  const recentActivities = [
    { id: '1', type: 'quiz', text: 'Completed Chapter 1 Quiz: Self-Attention', score: '95%', time: '2 hours ago' },
    { id: '2', type: 'lesson', text: 'Finished Module 2.1: Positional Encodings', time: 'Yesterday' },
    { id: '3', type: 'course', text: 'Synthesized Course: Neural Network Optimization', time: '2 days ago' }
  ]

  // Simulated AI suggestions
  const aiSuggestions = [
    {
      id: '1',
      title: 'Practice Scaled Attention Flashcards',
      reason: 'Target weak concept identified during quiz #1',
      action: 'Start Practice'
    },
    {
      id: '2',
      title: 'Complete Module 1.3 Quiz',
      reason: 'Solidify understanding of query-key vector projection',
      action: 'Take Quiz'
    }
  ]

  return (
    <div className="space-y-10 font-sans text-xs">
      
      {/* 1. Welcome Header */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-200/80 pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="secondary" className="gap-1 bg-zinc-100 text-zinc-900 border-zinc-200">
                <Sparkles className="h-3 w-3" />
                <span>AI Learning OS</span>
              </Badge>
              <span className="text-zinc-400">•</span>
              <span className="text-xs font-mono text-zinc-500">{getFormattedDate()}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-950 leading-tight">
              {getGreeting()}, <span className="underline decoration-zinc-200 underline-offset-4">{user?.name || 'Learner'}</span>
            </h1>

            <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed max-w-2xl font-normal">
              Your autonomous AI learning workspace is operational. {courses.length} active knowledge bases indexed.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-semibold">
              <Flame className="h-4 w-4 text-zinc-950" />
              <span>{data?.stats?.current_streak_days || 5} Day Streak</span>
            </div>

            <Button onClick={onUploadClick} size="default" className="gap-2 font-semibold shadow-subtle">
              <Plus className="h-4 w-4" />
              <span>Synthesize PDF</span>
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Top Grid: Continue Learning Hero + Quick Upload Box */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Continue Learning High-Impact Card (2 Columns) */}
        {continueCourse ? (
          <Card className="lg:col-span-2 p-6 sm:p-8 bg-zinc-950 text-white border-zinc-900 shadow-modal relative overflow-hidden flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge className="bg-white/10 text-white border-white/10 hover:bg-white/20 gap-1.5 font-normal">
                  <Play className="h-3 w-3 fill-white" /> Jump back in
                </Badge>
                <span className="text-xs font-mono text-zinc-400">
                  {continueCourse.completion_percentage || 0}% Complete
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                  {continueCourse.title}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-400 line-clamp-2 leading-relaxed">
                  {continueCourse.description}
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Current Chapter: Module 1.2 • Scaled Attention</span>
                  <span>~12 mins remaining</span>
                </div>
                <Progress value={continueCourse.completion_percentage || 25} className="h-1.5 bg-white/10" />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3 text-xs text-zinc-400">
                  <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> {(continueCourse as any).total_chapters || (continueCourse as any).module_count || 4} Modules</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {(continueCourse as any).estimated_hours || 2}h Est.</span>
                </div>

                <Link to={`/courses/${continueCourse.course_id}`}>
                  <Button size="default" className="bg-white text-zinc-950 hover:bg-zinc-100 font-semibold gap-2">
                    <span>Resume Masterclass</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="lg:col-span-2 p-8 bg-zinc-950 text-white flex flex-col justify-center items-center text-center space-y-4">
            <Brain className="h-10 w-10 text-zinc-400" />
            <h3 className="text-xl font-bold">No Active Course Yet</h3>
            <p className="text-xs text-zinc-400 max-w-md">Upload your first document to generate an interactive AI masterclass.</p>
            <Button onClick={onUploadClick} variant="secondary" size="default">Synthesize Document</Button>
          </Card>
        )}

        {/* Quick Upload Box (1 Column) */}
        <Card className="p-6 border-2 border-dashed border-zinc-200 bg-zinc-50/50 hover:border-zinc-400 hover:bg-zinc-50 transition-all flex flex-col justify-between space-y-4 cursor-pointer" onClick={onUploadClick}>
          <div className="space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-zinc-950 text-white flex items-center justify-center shadow-sm">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-950">Quick PDF Upload</h3>
              <p className="text-xs text-zinc-500 leading-relaxed mt-1">
                Drop any document here to immediately generate an AI course with active recall quizzes.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge variant="secondary" className="bg-white text-zinc-800 border-zinc-200 text-[10px] font-mono">PDF</Badge>
              <Badge variant="secondary" className="bg-white text-zinc-800 border-zinc-200 text-[10px] font-mono">DOCX</Badge>
              <Badge variant="secondary" className="bg-white text-zinc-800 border-zinc-200 text-[10px] font-mono">TXT</Badge>
              <Badge variant="secondary" className="bg-zinc-200/60 text-zinc-600 text-[10px]">Max 100MB</Badge>
            </div>

            <Button variant="secondary" className="w-full justify-between text-xs font-semibold">
              <span>Select File</span>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </Card>

      </section>

      {/* 3. Middle Grid: Daily Progress + AI Recommendations + Activity Feed */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Progress Widget */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-zinc-950" />
              <h3 className="font-bold text-zinc-950">Daily Progress</h3>
            </div>
            <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200 font-mono">
              On Track
            </Badge>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-500 font-medium">Study Goal (25 / 30 mins)</span>
              <span className="font-mono font-bold text-zinc-950">83%</span>
            </div>
            <Progress value={83} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs pt-2">
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-1">
              <div className="text-lg font-black text-zinc-950">4 / 5</div>
              <div className="text-[11px] text-zinc-500">Lessons Completed</div>
            </div>
            <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-1">
              <div className="text-lg font-black text-zinc-950">92%</div>
              <div className="text-[11px] text-zinc-500">Average Score</div>
            </div>
          </div>
        </Card>

        {/* AI Recommendations Widget */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-zinc-950" />
              <h3 className="font-bold text-zinc-950">AI Study Recommendations</h3>
            </div>
            <Badge variant="secondary">Gemini 2.0</Badge>
          </div>

          <div className="space-y-3">
            {aiSuggestions.map((sug) => (
              <div key={sug.id} className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 hover:border-zinc-300 transition-all space-y-2">
                <div>
                  <h4 className="font-bold text-zinc-950">{sug.title}</h4>
                  <p className="text-[11px] text-zinc-500 leading-snug">{sug.reason}</p>
                </div>
                <Button variant="ghost" size="sm" className="h-7 text-xs font-semibold px-2 gap-1 text-zinc-950 hover:bg-zinc-200/60">
                  <span>{sug.action}</span>
                  <ChevronRight className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activity Timeline */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-zinc-950" />
              <h3 className="font-bold text-zinc-950">Recent Activity</h3>
            </div>
            <span className="text-[11px] text-zinc-400 font-mono">Live Feed</span>
          </div>

          <div className="space-y-3">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-start gap-3 text-xs border-b border-zinc-100 last:border-0 pb-2.5 last:pb-0">
                <div className="h-7 w-7 rounded-xl bg-zinc-100 text-zinc-950 flex items-center justify-center shrink-0 mt-0.5">
                  {act.type === 'quiz' ? <Award className="h-3.5 w-3.5" /> : act.type === 'lesson' ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <BookOpen className="h-3.5 w-3.5" />}
                </div>
                <div className="space-y-0.5">
                  <p className="font-medium text-zinc-900 leading-snug">{act.text}</p>
                  <p className="text-[10px] text-zinc-400 font-mono">{act.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

      </section>

      {/* 4. Pinned Courses Section (If Any) */}
      {pinnedCourses.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-200/80 pb-3">
            <Bookmark className="h-4 w-4 text-zinc-950 fill-zinc-950" />
            <h3 className="text-lg font-extrabold tracking-tight text-zinc-950">Pinned Knowledge Bases</h3>
            <Badge variant="secondary" className="font-mono text-[10px]">{pinnedCourses.length}</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pinnedCourses.map((course) => (
              <div key={course.course_id} className="relative group">
                <CourseCard course={course} />
                <button
                  onClick={(e) => togglePin(course.course_id, e)}
                  className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-white border border-zinc-200 text-zinc-950 shadow-subtle hover:bg-zinc-100 transition-colors"
                  title="Unpin Course"
                >
                  <Bookmark className="h-4 w-4 fill-zinc-950" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. All Synthesized Courses & Search/Filter Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-200/80 pb-4">
          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-zinc-950">All Synthesized Knowledge Bases</h3>
            <p className="text-xs text-zinc-500">Access and study your autonomous courses</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
              <Input
                type="text"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-9 text-xs"
              />
            </div>

            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl w-full sm:w-auto text-xs">
              <button
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  activeFilter === 'all'
                    ? 'bg-white text-zinc-950 font-semibold shadow-subtle'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                All ({courses.length})
              </button>
              <button
                onClick={() => setActiveFilter('in_progress')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  activeFilter === 'in_progress'
                    ? 'bg-white text-zinc-950 font-semibold shadow-subtle'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                In Progress
              </button>
              <button
                onClick={() => setActiveFilter('completed')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  activeFilter === 'completed'
                    ? 'bg-white text-zinc-950 font-semibold shadow-subtle'
                    : 'text-zinc-600 hover:text-zinc-950'
                }`}
              >
                Completed
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading AI Learning Workspace..." />
        ) : filteredCourses.length === 0 ? (
          <EmptyState
            title="No Knowledge Bases Found"
            description={
              searchQuery
                ? `No courses matched your query "${searchQuery}".`
                : "You haven't synthesized any PDF documents yet. Upload your first PDF to generate an interactive course."
            }
            actionLabel="Synthesize First PDF"
            onAction={onUploadClick}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course: DashboardCourseCard) => {
              const isPinned = pinnedCourseIds.includes(course.course_id)
              return (
                <div key={course.course_id} className="relative group">
                  <CourseCard course={course} />
                  <button
                    onClick={(e) => togglePin(course.course_id, e)}
                    className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-white/90 backdrop-blur-sm border border-zinc-200 text-zinc-400 group-hover:text-zinc-950 shadow-subtle hover:bg-zinc-100 transition-all"
                    title={isPinned ? 'Unpin Course' : 'Pin Course'}
                  >
                    <Bookmark className={`h-4 w-4 ${isPinned ? 'fill-zinc-950 text-zinc-950' : ''}`} />
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>

    </div>
  )
}
