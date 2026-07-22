import apiClient from './client'
import { MindmapResponse } from '../types'

export async function getMindmap(courseId: string): Promise<MindmapResponse> {
  const response = await apiClient.get<MindmapResponse>(`/mindmap/${courseId}`)
  return response.data
}

export async function regenerateMindmap(courseId: string): Promise<MindmapResponse> {
  const response = await apiClient.post<MindmapResponse>(`/mindmap/${courseId}/regenerate`)
  return response.data
}
