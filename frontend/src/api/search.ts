import apiClient from './client'
import { SearchResponse } from '../types'

export async function search(query: string): Promise<SearchResponse> {
  const response = await apiClient.get<SearchResponse>('/search/', {
    params: { q: query }
  })
  return response.data
}
