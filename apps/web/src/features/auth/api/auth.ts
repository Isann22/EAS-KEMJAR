import { apiPost } from '@/lib/api-client'
import { LoginRequest, RegisterRequest, AuthResponse } from '../types'

export const login = async (data: LoginRequest) => {
  return apiPost<AuthResponse>('/api/v1/auth/login', data)
}

export const register = async (data: RegisterRequest) => {
  return apiPost<AuthResponse>('/api/v1/auth/register', data)
}

export const logout = async () => {
  return apiPost<{ message: string }>('/api/v1/auth/logout', {})
}
