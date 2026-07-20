import apiClient from './client'
import { QuizGenerateResponse, QuizSubmitResponse, QuizAttemptItem } from '../types'

export async function generateQuiz(chapterId: string): Promise<QuizGenerateResponse> {
  const response = await apiClient.post<QuizGenerateResponse>(`/quiz/generate/${chapterId}`)
  return response.data
}

export async function submitQuiz(
  attemptId: string,
  answers: Record<string, string>
): Promise<QuizSubmitResponse> {
  const response = await apiClient.post<QuizSubmitResponse>('/quiz/submit', {
    attempt_id: attemptId,
    answers
  })
  return response.data
}

export async function getQuizAttempts(chapterId: string): Promise<QuizAttemptItem[]> {
  const response = await apiClient.get<QuizAttemptItem[]>(`/quiz/attempts/${chapterId}`)
  return response.data
}
