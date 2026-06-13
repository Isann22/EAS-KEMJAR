import { z } from 'zod'

export const createFieldSchema = z.object({
  name: z.string().min(3, 'Nama lahan minimal 3 karakter').max(100),
  area: z.number().positive('Luas lahan harus lebih besar dari 0'),
  areaUnit: z.enum(['HECTARE', 'METER_SQUARE']),
  province: z.string().min(3).max(100).transform(val => val.trim().toUpperCase()),
  city: z.string().min(3).max(100).transform(val => val.trim().toUpperCase()),
  soilType: z.string().max(100).optional(),
  mainCommodity: z.string().max(100).optional(),
})

export const updateFieldSchema = createFieldSchema.partial()

export const fieldResponseSchema = z.object({
  id: z.string(),
  farmerId: z.string(),
  name: z.string(),
  area: z.number(),
  areaUnit: z.enum(['HECTARE', 'METER_SQUARE']),
  province: z.string(),
  city: z.string(),
  soilType: z.string().nullable(),
  mainCommodity: z.string().nullable(),
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date()),
})

export type CreateFieldRequest = z.infer<typeof createFieldSchema>
export type UpdateFieldRequest = z.infer<typeof updateFieldSchema>
export type FieldResponse = z.infer<typeof fieldResponseSchema>
