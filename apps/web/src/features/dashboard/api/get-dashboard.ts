import { apiFetch } from '@/lib/api-client'
import type { DashboardMetrics } from '../types'

export async function getDashboardOverview(headers?: HeadersInit) {
  return apiFetch<DashboardMetrics>('/api/v1/farmer/dashboard', {
    headers
  })
}
