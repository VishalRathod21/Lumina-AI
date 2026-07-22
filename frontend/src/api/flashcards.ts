import apiClient from './client'
import { Flashcard } from '../types'

export async function generateFlashcards(chapterId: string): Promise<Flashcard[]> {
  const response = await apiClient.post<Flashcard[]>(`/flashcards/generate/${chapterId}`)
  return response.data
}

export async function getFlashcards(chapterId: string): Promise<Flashcard[]> {
  const response = await apiClient.get<Flashcard[]>(`/flashcards/${chapterId}`)
  return response.data
}
