import { apiFetch, apiPost } from '@/lib/api-client'
import type { CreateFieldRequest, UpdateFieldRequest, FieldResponse } from './types'

export async function getFields(headers?: HeadersInit) {
  return apiFetch<FieldResponse[]>('/api/v1/farmer/fields', {
    headers,
  })
}

export async function createField(data: CreateFieldRequest) {
  return apiPost<FieldResponse>('/api/v1/farmer/fields', data)
}

export async function updateField(id: string, data: UpdateFieldRequest) {
  return apiFetch<FieldResponse>(`/api/v1/farmer/fields/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function deleteField(id: string) {
  return apiFetch<null>(`/api/v1/farmer/fields/${id}`, {
    method: 'DELETE',
  })
}
