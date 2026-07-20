import apiClient from './client'
import { LessonProgress, CourseProgressResponse } from '../types'

export async function updateLessonProgress(
  lessonId: string,
  data: { completed: boolean; time_spent_seconds?: number }
): Promise<LessonProgress> {
  const response = await apiClient.post<LessonProgress>(`/progress/lesson/${lessonId}`, data)
  return response.data
}

export async function getCourseProgress(courseId: string): Promise<CourseProgressResponse> {
  const response = await apiClient.get<CourseProgressResponse>(`/progress/course/${courseId}`)
  return response.data
}

export async function getLessonProgress(lessonId: string): Promise<LessonProgress> {
  const response = await apiClient.get<LessonProgress>(`/progress/lesson/${lessonId}`)
  return response.data
}
