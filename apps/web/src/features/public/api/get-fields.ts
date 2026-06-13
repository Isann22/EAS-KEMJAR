import { apiFetch } from '@/lib/api-client'

export type PublicField = {
  id: string
  name: string
  area: number
  areaUnit: string
  province: string
  city: string
  mainCommodity: string | null
}

export const getFields = (province?: string) => {
  const params = province ? `?province=${encodeURIComponent(province)}` : ''
  return apiFetch<PublicField[]>(`/api/v1/public/fields${params}`, {
    cache: 'no-store',
  } as RequestInit)
}
