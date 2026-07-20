import apiClient from './client'
import { ChatMessage, ChatHistoryResponse } from '../types'

export async function sendChatMessage(documentId: string, message: string): Promise<ChatMessage> {
  const response = await apiClient.post<ChatMessage>(`/chat/${documentId}`, { message })
  return response.data
}

export async function getChatHistory(documentId: string): Promise<ChatHistoryResponse> {
  const response = await apiClient.get<ChatHistoryResponse>(`/chat/${documentId}/history`)
  return response.data
}
