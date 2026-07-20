import apiClient from './client'
import { AuthResponse, User } from '../types'

export async function signup(data: { email: string; password: string; name: string }): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/signup', data)
  return response.data
}

export async function login(data: { email: string; password: string }): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>('/auth/login', data)
  return response.data
}

export async function getMe(): Promise<User> {
  const response = await apiClient.get<User>('/auth/me')
  return response.data
}
