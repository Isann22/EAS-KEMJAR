import { apiFetch, ApiResponse } from '@/lib/api-client'
import { AdminDashboardResponse, AdminFieldResponse, AdminHarvestResponse } from './types'

export const getAdminDashboard = async (init?: RequestInit) => {
  return apiFetch<AdminDashboardResponse>('/api/v1/admin/dashboard', init)
}

export const getAdminFields = async (page: number = 1, limit: number = 20, init?: RequestInit) => {
  return apiFetch<AdminFieldResponse[]>(`/api/v1/admin/fields?page=${page}&limit=${limit}`, init)
}

export const getAdminHarvests = async (page: number = 1, limit: number = 20, init?: RequestInit) => {
  return apiFetch<AdminHarvestResponse[]>(`/api/v1/admin/harvests?page=${page}&limit=${limit}`, init)
}
