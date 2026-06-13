import { apiFetch, apiPost } from '@/lib/api-client'
import type { CreateHarvestRequest, UpdateHarvestRequest, HarvestResponse } from './types'

export async function getHarvests(headers?: HeadersInit) {
  return apiFetch<HarvestResponse[]>('/api/v1/farmer/harvests', {
    headers,
  })
}

export async function createHarvest(data: CreateHarvestRequest) {
  return apiPost<HarvestResponse>('/api/v1/farmer/harvests', data)
}

export async function updateHarvest(id: string, data: UpdateHarvestRequest) {
  return apiFetch<HarvestResponse>(`/api/v1/farmer/harvests/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deleteHarvest(id: string) {
  return apiFetch<null>(`/api/v1/farmer/harvests/${id}`, {
    method: 'DELETE',
  })
}
