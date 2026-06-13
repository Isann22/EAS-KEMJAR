import { apiFetch } from '@/lib/api-client'

export type FieldStatistics = {
  province: string
  totalFields: number
  totalArea: number
  areaUnit: string
}

type ApiStatisticResponse = {
  province: string
  totalAreaHectare: number
  totalFields: number
}

export const getStatistics = async (province?: string) => {
  const res = await apiFetch<ApiStatisticResponse[]>(`/api/v1/public/fields/statistics`, {
    cache: 'no-store',
  } as RequestInit)

  let data = res.data || []
  
  // Filter by province on the frontend since API returns all provinces
  if (province) {
    data = data.filter(s => s.province.toLowerCase() === province.toLowerCase())
  } else {
    // If no province specified, aggregate all provinces together
    const totalArea = data.reduce((acc, curr) => acc + curr.totalAreaHectare, 0)
    const totalFields = data.reduce((acc, curr) => acc + curr.totalFields, 0)
    
    if (data.length > 0) {
      data = [{
        province: 'Semua Provinsi',
        totalAreaHectare: totalArea,
        totalFields: totalFields
      }]
    }
  }

  // Map to frontend expected shape
  const mapped: FieldStatistics[] = data.map(item => ({
    province: item.province,
    totalFields: item.totalFields,
    totalArea: item.totalAreaHectare,
    areaUnit: 'Hektar'
  }))

  return { ...res, data: mapped }
}
