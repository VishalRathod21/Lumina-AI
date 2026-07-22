import apiClient from './client'
import type { Course, CourseListItem } from '../types'

export async function getCourse(courseId: string): Promise<Course> {
  const response = await apiClient.get<Course>(`/courses/${courseId}`)
  return response.data
}

export async function listCourses(): Promise<CourseListItem[]> {
  const response = await apiClient.get<CourseListItem[]>('/courses/')
  return response.data
}
