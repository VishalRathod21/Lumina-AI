import apiClient from './client'
import { Document, DocumentUploadResponse, Course } from '../types'

export async function uploadDocument(file: File): Promise<DocumentUploadResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiClient.post<DocumentUploadResponse>('/documents/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

export async function listDocuments(): Promise<Document[]> {
  const response = await apiClient.get<Document[]>('/documents/')
  return response.data
}

export async function getDocument(id: string): Promise<Document> {
  const response = await apiClient.get<Document>(`/documents/${id}`)
  return response.data
}

export async function generateCourse(documentId: string): Promise<Course> {
  const response = await apiClient.post<Course>(`/courses/generate/${documentId}`)
  return response.data
}
