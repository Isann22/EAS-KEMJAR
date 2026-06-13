import { z } from 'zod'

export const harvestUnitEnum = z.enum(['KILOGRAM', 'TON', 'LITER', 'PIECE'])
export const harvestQualityEnum = z.enum(['GRADE_A', 'GRADE_B', 'GRADE_C', 'REJECT'])

export const createHarvestSchema = z.object({
  fieldId: z.string().min(1, 'Lahan harus dipilih'),
  date: z.string().min(1, 'Tanggal panen harus diisi'),
  commodity: z.string().min(1, 'Komoditas harus diisi'),
  quantity: z.number().positive('Kuantitas harus lebih dari 0'),
  unit: harvestUnitEnum.optional().default('KILOGRAM'),
  quality: harvestQualityEnum.optional(),
  price: z.number().nonnegative('Harga tidak boleh negatif').optional(),
  notes: z.string().optional()
})

export const updateHarvestSchema = createHarvestSchema.partial().omit({ fieldId: true })

export const harvestResponseSchema = z.object({
  id: z.string(),
  fieldId: z.string(),
  date: z.string().or(z.date()),
  commodity: z.string(),
  quantity: z.number(),
  unit: harvestUnitEnum,
  quality: harvestQualityEnum.nullable(),
  price: z.number().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string().or(z.date()),
  updatedAt: z.string().or(z.date())
})

export type CreateHarvestRequest = z.infer<typeof createHarvestSchema>
export type UpdateHarvestRequest = z.infer<typeof updateHarvestSchema>
export type HarvestResponse = z.infer<typeof harvestResponseSchema>
