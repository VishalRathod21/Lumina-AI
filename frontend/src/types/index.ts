export interface User {
  id: string
  email: string
  name: string
}

export type DocumentStatus = 'uploaded' | 'processing' | 'ready' | 'failed'

export interface Document {
  id: string
  filename: string
  page_count: number
  status: DocumentStatus
  created_at: string
}

export interface DocumentUploadResponse {
  id: string
  filename: string
  status: DocumentStatus
  message: string
}

export interface Lesson {
  id: string
  title: string
  order_index: number
  content: string
  key_takeaways: string[]
  examples: string[]
  summary: string
}

export interface Chapter {
  id: string
  title: string
  order_index: number
  summary: string
  lessons: Lesson[]
}

export interface Course {
  id: string
  document_id?: string
  title: string
  description: string
  estimated_time_hours: number
  difficulty_level: string
  learning_objectives: string[]
  prerequisites: string[]
  chapters: Chapter[]
  created_at?: string
}

export interface CourseListItem {
  id: string
  title: string
  description: string
  difficulty_level: string
  chapter_count: number
  created_at: string
}

export interface DashboardCourseCard {
  course_id: string
  title: string
  description: string
  difficulty_level: string
  thumbnail_color: string
  completion_percentage: number
  total_lessons: number
  quiz_average_score: number | null
  last_accessed: string | null
}

export interface DashboardStats {
  total_courses: number
  total_lessons_completed: number
  total_time_spent_hours: number
  average_quiz_score: number | null
  current_streak_days: number
}

export interface DashboardResponse {
  stats: DashboardStats
  recent_courses: DashboardCourseCard[]
  all_courses: DashboardCourseCard[]
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface LessonProgress {
  id?: string
  lesson_id: string
  completed: boolean
  time_spent_seconds: number
  completed_at?: string
}

export interface ChapterProgressInfo {
  chapter_id: string
  total_lessons: number
  completed_lessons: number
  lessons: Array<{
    lesson_id: string
    completed: boolean
    time_spent_seconds: number
  }>
}

export interface CourseProgressResponse {
  total_lessons: number
  completed_lessons: number
  completion_percentage: number
  chapters: ChapterProgressInfo[]
}

export interface ChatMessage {
  id?: string
  role: 'user' | 'assistant'
  content: string
  created_at?: string
}

export interface ChatHistoryResponse {
  messages: ChatMessage[]
}

export interface QuizQuestion {
  id: string
  type?: 'mcq' | 'true_false' | 'short_answer' | string
  question: string
  options: string[]
}

export interface QuizGenerateResponse {
  attempt_id: string
  chapter_id: string
  questions: QuizQuestion[]
}

export interface QuizResultItem {
  question_id: string
  question: string
  submitted_answer: string
  correct_answer: string
  is_correct: boolean
  explanation: string
}

export interface QuizSubmitResponse {
  score: number
  total: number
  results: QuizResultItem[]
}

export interface QuizAttemptItem {
  id: string
  score: number
  created_at: string
}

export interface SearchResultItem {
  type: 'chapter' | 'lesson'
  course_id: string
  course_title: string
  chapter_id: string
  chapter_title: string
  lesson_id?: string | null
  lesson_title?: string | null
  snippet: string
  relevance_score: number
}

export interface SearchResponse {
  query: string
  results: SearchResultItem[]
}

export interface Flashcard {
  id: string
  front: string
  back: string
  difficulty?: string
}

export interface MindmapRoot {
  id: string
  label: string
}

export interface MindmapNode {
  id: string
  label: string
  parent_id: string
  level: number
  description?: string
}

export interface MindmapCrossLink {
  from_id: string
  to_id: string
  relationship: string
}

export interface MindmapResponse {
  root: MindmapRoot
  nodes: MindmapNode[]
  cross_links?: MindmapCrossLink[]
}

