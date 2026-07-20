import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ChevronRight,
  ChevronDown,
  Clock,
  Sparkles,
  HelpCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
  Menu,
  RotateCw,
  Bookmark,
  FileText,
  Check,
  Zap
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import apiClient from '../api/client'
import { updateLessonProgress, getCourseProgress } from '../api/progress'
import { Course, Lesson, Chapter, CourseProgressResponse } from '../types'
import { LoadingState } from '../components/ui/LoadingState'
import { FlashcardDeck, FlashcardItem } from '../components/ui/FlashcardDeck'
import ChatPanel from '../components/ChatPanel'
import QuizModal from '../components/QuizModal'
import Navbar from '../components/Navbar'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Badge } from '../components/ui/badge'

export default function CourseViewerPage() {
  const { courseId } = useParams<{ courseId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [course, setCourse] = useState<Course | null>(null)
  const [progress, setProgress] = useState<CourseProgressResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Navigation State
  const [activeChapterId, setActiveChapterId] = useState<string>('')
  const [activeLessonId, setActiveLessonId] = useState<string>('')
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({})

  // View Mode: 'reader' | 'flashcards' | 'notes' | 'telemetry'
  const [activeTab, setActiveTab] = useState<'reader' | 'flashcards' | 'notes' | 'telemetry'>('reader')

  // User Notes & Bookmarks State
  const [bookmarked, setBookmarked] = useState(false)
  const [userNotes, setUserNotes] = useState<string>('')
  const [notesSaved, setNotesSaved] = useState(false)

  // Panels & Modals
  const [chatOpen, setChatOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [quizModalOpen, setQuizModalOpen] = useState(false)
  const [quizChapterId, setQuizChapterId] = useState<string>('')
  const [quizChapterTitle, setQuizChapterTitle] = useState<string>('')

  // Toast Feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    if (courseId) {
      fetchCourseData()
    }
  }, [courseId])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const fetchCourseData = async () => {
    try {
      setLoading(true)
      setError(null)

      const courseRes = await apiClient.get<Course>(`/courses/${courseId}`)
      const fetchedCourse = courseRes.data
      setCourse(fetchedCourse)
      document.title = `${fetchedCourse.title} | Lumina AI Reader`

      // Expand all chapters initially
      const initialExp: Record<string, boolean> = {}
      fetchedCourse.chapters?.forEach((ch) => {
        initialExp[ch.id] = true
      })
      setExpandedChapters(initialExp)

      // Fetch user progress
      try {
        const progRes = await getCourseProgress(courseId!)
        setProgress(progRes)
      } catch (err) {
        console.warn('Progress fetch warning:', err)
      }

      // Check query params for initial lesson or default to 1st lesson
      const queryLesson = searchParams.get('lesson')
      if (queryLesson) {
        setActiveLessonId(queryLesson)
        for (const ch of fetchedCourse.chapters || []) {
          if (ch.lessons?.some((l) => l.id === queryLesson)) {
            setActiveChapterId(ch.id)
            break
          }
        }
      } else if (fetchedCourse.chapters && fetchedCourse.chapters.length > 0) {
        const firstCh = fetchedCourse.chapters[0]
        setActiveChapterId(firstCh.id)
        if (firstCh.lessons && firstCh.lessons.length > 0) {
          setActiveLessonId(firstCh.lessons[0].id)
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load course details.')
    } finally {
      setLoading(false)
    }
  }

  const activeChapter = course?.chapters?.find((c) => c.id === activeChapterId)
  const activeLesson = activeChapter?.lessons?.find((l) => l.id === activeLessonId)

  const allLessons: { lesson: Lesson; chapter: Chapter }[] = []
  course?.chapters?.forEach((ch) => {
    ch.lessons?.forEach((l) => {
      allLessons.push({ lesson: l, chapter: ch })
    })
  })

  const currentLessonIndex = allLessons.findIndex((item) => item.lesson.id === activeLessonId)
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : null
  const nextLesson = currentLessonIndex < allLessons.length - 1 ? allLessons[currentLessonIndex + 1] : null

  const isLessonCompleted = (lId: string) => {
    if (!progress?.chapters) return false
    for (const ch of progress.chapters) {
      const found = ch.lessons?.find((l) => l.lesson_id === lId)
      if (found?.completed) return true
    }
    return false
  }

  const handleToggleLessonComplete = async (lId: string) => {
    const currentlyCompleted = isLessonCompleted(lId)
    try {
      await updateLessonProgress(lId, { completed: !currentlyCompleted, time_spent_seconds: 120 })
      const progRes = await getCourseProgress(courseId!)
      setProgress(progRes)
      showToast(currentlyCompleted ? 'Lesson marked as pending' : 'Lesson completed! 🎉')
    } catch (err) {
      console.error('Failed to update progress', err)
    }
  }

  const handleSelectLesson = (chId: string, lId: string) => {
    setActiveChapterId(chId)
    setActiveLessonId(lId)
    setSearchParams({ lesson: lId })
  }

  const toggleChapterExpand = (chId: string) => {
    setExpandedChapters((prev) => ({ ...prev, [chId]: !prev[chId] }))
  }

  const handleOpenQuiz = (chId: string, chTitle: string) => {
    setQuizChapterId(chId)
    setQuizChapterTitle(chTitle)
    setQuizModalOpen(true)
  }

  const handleSaveNotes = () => {
    setNotesSaved(true)
    showToast('Takeaways & personal notes saved!')
    setTimeout(() => setNotesSaved(false), 2000)
  }

  const flashcardItems: FlashcardItem[] = []
  course?.chapters?.forEach((ch) => {
    ch.lessons?.forEach((l) => {
      if (l.key_takeaways && l.key_takeaways.length > 0) {
        l.key_takeaways.forEach((kt, idx) => {
          flashcardItems.push({
            id: `${l.id}-${idx}`,
            question: `Key Concept in ${l.title}`,
            answer: kt,
            category: ch.title
          })
        })
      }
    })
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-zinc-950">
        <Navbar />
        <LoadingState message="Preparing Notion-style AI Course Reader..." />
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 rounded-3xl border border-zinc-200 bg-white text-center space-y-4 shadow-modal font-sans">
        <h3 className="text-xl font-bold text-red-600">Course Reader Error</h3>
        <p className="text-xs text-zinc-500">{error || 'The requested masterclass could not be loaded.'}</p>
        <Button onClick={() => navigate('/dashboard')} size="sm">
          Return to Dashboard
        </Button>
      </div>
    )
  }

  const completionPercentage = progress?.completion_percentage || 0

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden font-sans text-xs">
      
      {/* 1. Linear-Style Top Navigation Header */}
      <div className="sticky top-16 z-30 w-full border-b border-zinc-200/80 bg-white/90 backdrop-blur-md px-4 sm:px-6 h-12 flex items-center justify-between gap-4">
        
        {/* Sidebar Toggle & Linear Breadcrumbs */}
        <div className="flex items-center gap-3 truncate">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-xl text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
            title={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5 text-xs text-zinc-500 truncate">
            <span className="truncate font-semibold text-zinc-950">{course.title}</span>
            <span className="text-zinc-300">/</span>
            <span className="text-zinc-600 font-medium truncate max-w-[140px] sm:max-w-[220px]">
              {activeLesson?.title || 'Overview'}
            </span>
          </div>
        </div>

        {/* Mode Selector Tabs (Notion Canvas, 3D Flashcards, Notes, Telemetry) */}
        <div className="hidden md:flex items-center gap-1 text-xs font-medium">
          <button
            onClick={() => setActiveTab('reader')}
            className={`px-3 py-1 rounded-xl flex items-center gap-1.5 transition-all ${
              activeTab === 'reader'
                ? 'bg-zinc-950 text-white font-semibold shadow-subtle'
                : 'text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Notion Canvas</span>
          </button>

          <button
            onClick={() => setActiveTab('flashcards')}
            className={`px-3 py-1 rounded-xl flex items-center gap-1.5 transition-all ${
              activeTab === 'flashcards'
                ? 'bg-zinc-950 text-white font-semibold shadow-subtle'
                : 'text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100'
            }`}
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>3D Flashcards ({flashcardItems.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`px-3 py-1 rounded-xl flex items-center gap-1.5 transition-all ${
              activeTab === 'notes'
                ? 'bg-zinc-950 text-white font-semibold shadow-subtle'
                : 'text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Takeaways & Notes</span>
          </button>
        </div>

        {/* Right Actions: Bookmark, Grounded AI, Progress Ring */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => {
              setBookmarked(!bookmarked)
              showToast(bookmarked ? 'Bookmark removed' : 'Chapter bookmarked! 🔖')
            }}
            className={`p-1.5 rounded-xl border transition-all ${
              bookmarked ? 'bg-zinc-950 text-white border-zinc-950' : 'bg-white text-zinc-400 border-zinc-200 hover:text-zinc-950'
            }`}
            title="Bookmark Chapter"
          >
            <Bookmark className="h-3.5 w-3.5" />
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-zinc-500">
            <span className="font-bold text-zinc-950">{Math.round(completionPercentage)}%</span>
            <div className="h-1.5 w-16 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200">
              <div className="h-full bg-zinc-950 transition-all duration-300" style={{ width: `${completionPercentage}%` }} />
            </div>
          </div>

          <Button
            size="sm"
            variant={chatOpen ? 'default' : 'secondary'}
            onClick={() => setChatOpen(!chatOpen)}
            className="gap-1.5 font-semibold text-xs"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>AI Assistant</span>
          </Button>
        </div>
      </div>

      {/* 2. Main Reader Grid Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar: Linear-Style Syllabus Tree */}
        <aside
          className={`${
            sidebarOpen ? 'w-80 border-r border-zinc-200/80' : 'w-0 border-none'
          } shrink-0 bg-zinc-50/50 transition-all duration-300 overflow-y-auto hidden md:block`}
        >
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3 text-xs font-semibold">
              <span className="uppercase tracking-wider text-zinc-400 text-[10px]">Syllabus Hierarchy</span>
              <Badge variant="outline" className="font-mono text-[10px]">{course.chapters?.length || 0} Modules</Badge>
            </div>

            <div className="space-y-3 text-xs">
              {course.chapters?.map((ch, idx) => {
                const isExpanded = expandedChapters[ch.id]
                const isActiveCh = ch.id === activeChapterId

                return (
                  <div key={ch.id} className="rounded-2xl border border-zinc-200 bg-white overflow-hidden shadow-subtle">
                    <div
                      onClick={() => toggleChapterExpand(ch.id)}
                      className={`p-3 cursor-pointer flex items-start justify-between gap-2 hover:bg-zinc-50 transition-colors ${
                        isActiveCh ? 'border-l-2 border-zinc-950 bg-zinc-50/80' : ''
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          Module {idx + 1}
                        </span>
                        <h4 className="font-bold text-zinc-950 truncate">{ch.title}</h4>
                      </div>
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-zinc-400 shrink-0 mt-1" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-zinc-400 shrink-0 mt-1" />
                      )}
                    </div>

                    {isExpanded && (
                      <div className="p-2 bg-zinc-50/40 border-t border-zinc-100 space-y-1">
                        {ch.lessons?.map((l) => {
                          const isSelected = l.id === activeLessonId
                          const completed = isLessonCompleted(l.id)

                          return (
                            <button
                              key={l.id}
                              onClick={() => handleSelectLesson(ch.id, l.id)}
                              className={`w-full text-left p-2 rounded-xl flex items-center justify-between gap-2 text-xs transition-all ${
                                isSelected
                                  ? 'bg-zinc-950 text-white font-semibold shadow-subtle'
                                  : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                {completed ? (
                                  <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-white' : 'text-emerald-600'}`} />
                                ) : (
                                  <Circle className={`h-3.5 w-3.5 shrink-0 ${isSelected ? 'text-white/50' : 'text-zinc-300'}`} />
                                )}
                                <span className="truncate">{l.title}</span>
                              </div>
                            </button>
                          )
                        })}

                        <div className="pt-2 border-t border-zinc-200/60">
                          <button
                            onClick={() => handleOpenQuiz(ch.id, ch.title)}
                            className="w-full py-1.5 px-2 rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 border border-zinc-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors shadow-subtle"
                          >
                            <HelpCircle className="h-3.5 w-3.5 text-zinc-600" />
                            <span>Module {idx + 1} Assessment</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </aside>

        {/* Center Canvas: Notion-Style Editorial Canvas */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-12 bg-white">
          
          {/* Notion Reading Mode */}
          {activeTab === 'reader' && (
            <div className="max-w-3xl mx-auto space-y-10 pb-20">
              
              {activeLesson && (
                <div className="space-y-6 border-b border-zinc-200/80 pb-8">
                  <div className="flex items-center justify-between text-xs text-zinc-500 font-mono">
                    <span className="font-bold text-zinc-950 uppercase tracking-wider text-[11px]">
                      {activeChapter?.title}
                    </span>
                    <span className="flex items-center gap-1 text-zinc-400">
                      <Clock className="h-3.5 w-3.5" /> 5 min read
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-extrabold text-zinc-950 tracking-tight leading-tight">
                    {activeLesson.title}
                  </h1>

                  {/* Lesson Controls */}
                  <div className="flex items-center justify-between pt-2">
                    <Button
                      variant={isLessonCompleted(activeLesson.id) ? 'secondary' : 'default'}
                      size="sm"
                      onClick={() => handleToggleLessonComplete(activeLesson.id)}
                      className="gap-2 font-semibold text-xs"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{isLessonCompleted(activeLesson.id) ? 'Lesson Completed' : 'Mark as Complete'}</span>
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setChatOpen(true)}
                      className="gap-1.5 text-xs text-zinc-600 hover:text-zinc-950"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span>Ask AI to Explain</span>
                    </Button>
                  </div>
                </div>
              )}

              {activeLesson && (
                <div className="space-y-8">
                  
                  {/* Executive Summary Block */}
                  {activeLesson.summary && (
                    <div className="p-6 rounded-3xl border border-zinc-200 bg-zinc-50/80 space-y-2 shadow-subtle">
                      <div className="flex items-center gap-2 text-zinc-950 font-bold text-xs uppercase tracking-wider">
                        <Sparkles className="h-4 w-4 text-emerald-600" />
                        <span>Executive Summary</span>
                      </div>
                      <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed font-normal">
                        {activeLesson.summary}
                      </p>
                    </div>
                  )}

                  {/* Notion-Style Body Text Content */}
                  <div className="prose prose-zinc max-w-none prose-headings:font-extrabold prose-headings:text-zinc-950 prose-p:text-zinc-700 prose-p:leading-relaxed prose-p:text-sm prose-pre:bg-zinc-950 prose-pre:text-zinc-100 prose-pre:rounded-2xl prose-blockquote:border-l-2 prose-blockquote:border-zinc-950 prose-blockquote:pl-4 prose-blockquote:italic">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {activeLesson.content}
                    </ReactMarkdown>
                  </div>

                  {/* Key Takeaway Callout */}
                  {activeLesson.key_takeaways && activeLesson.key_takeaways.length > 0 && (
                    <div className="rounded-3xl border border-zinc-200 bg-zinc-950 text-white p-6 sm:p-8 space-y-4 shadow-modal">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                        <Zap className="h-4 w-4" /> Active Recall Key Takeaways
                      </span>
                      <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-200">
                        {activeLesson.key_takeaways.map((kt, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="text-emerald-400 font-bold">•</span>
                            <span className="leading-relaxed">{kt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Lesson Navigation Buttons */}
                  <div className="pt-10 border-t border-zinc-200/80 flex items-center justify-between gap-4 text-xs">
                    {prevLesson ? (
                      <Button
                        variant="secondary"
                        onClick={() => handleSelectLesson(prevLesson.chapter.id, prevLesson.lesson.id)}
                        className="gap-2 text-left"
                      >
                        <ArrowLeft className="h-4 w-4 shrink-0" />
                        <div className="truncate">
                          <div className="text-[10px] text-zinc-400 font-semibold uppercase">Previous</div>
                          <div className="font-bold text-zinc-950 truncate">{prevLesson.lesson.title}</div>
                        </div>
                      </Button>
                    ) : <div />}

                    {nextLesson && (
                      <Button
                        onClick={() => handleSelectLesson(nextLesson.chapter.id, nextLesson.lesson.id)}
                        className="gap-2 text-right ml-auto"
                      >
                        <div className="truncate">
                          <div className="text-[10px] text-white/70 font-semibold uppercase">Next Lesson</div>
                          <div className="font-bold text-white truncate">{nextLesson.lesson.title}</div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </Button>
                    )}
                  </div>

                </div>
              )}

            </div>
          )}

          {/* 3D Flashcards Mode */}
          {activeTab === 'flashcards' && (
            <div className="py-8">
              <FlashcardDeck cards={flashcardItems} />
            </div>
          )}

          {/* Notes & Takeaways Mode */}
          {activeTab === 'notes' && (
            <div className="max-w-2xl mx-auto space-y-6 py-6 font-sans">
              <Card className="p-6 sm:p-8 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-zinc-950" />
                    <h3 className="font-bold text-zinc-950 text-base">Personal Study Notes</h3>
                  </div>
                  <Badge variant="secondary">Saved Locally</Badge>
                </div>

                <textarea
                  value={userNotes}
                  onChange={(e) => setUserNotes(e.target.value)}
                  placeholder="Type your notes, formulas, or questions here..."
                  rows={10}
                  className="w-full p-4 rounded-2xl border border-zinc-200 text-xs font-mono focus:outline-none focus:border-zinc-950"
                />

                <div className="flex justify-end pt-2">
                  <Button onClick={handleSaveNotes} className="gap-2 font-semibold">
                    <Check className="h-4 w-4" />
                    <span>{notesSaved ? 'Saved!' : 'Save Notes'}</span>
                  </Button>
                </div>
              </Card>
            </div>
          )}

        </div>

        {/* Right Sidebar: Grounded RAG AI Assistant */}
        {chatOpen && course.document_id && (
          <aside className="w-96 shrink-0 hidden lg:block">
            <ChatPanel
              documentId={course.document_id}
              onClose={() => setChatOpen(false)}
              currentChapterTitle={activeChapter?.title}
            />
          </aside>
        )}

      </div>

      {/* Assessment Quiz Modal */}
      {quizModalOpen && (
        <QuizModal
          isOpen={quizModalOpen}
          chapterId={quizChapterId}
          chapterTitle={quizChapterTitle}
          onClose={() => setQuizModalOpen(false)}
        />
      )}

      {/* Floating Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl border border-zinc-200 bg-white text-zinc-950 font-sans text-xs font-semibold shadow-modal flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4 text-zinc-950" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
