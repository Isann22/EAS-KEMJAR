import { z } from 'zod'

export const harvestUnitEnum = z.enum(['KILOGRAM', 'TON', 'LITER', 'PIECE'])
export const harvestQualityEnum = z.enum(['GRADE_A', 'GRADE_B', 'GRADE_C', 'REJECT'])

export const createHarvestSchema = z.object({
  fieldId: z.string().uuid(),
  date: z.string().refine(val => !isNaN(Date.parse(val)), { message: "Invalid date format" }),
  commodity: z.string().min(1),
  quantity: z.number().positive(),
  unit: harvestUnitEnum.optional().default('KILOGRAM'),
  quality: harvestQualityEnum.optional(),
  price: z.number().nonnegative().optional(),
  notes: z.string().optional()
})

export const updateHarvestSchema = createHarvestSchema.partial().omit({ fieldId: true })

export const harvestResponseSchema = z.object({
  id: z.string().uuid(),
  fieldId: z.string().uuid(),
  date: z.date().or(z.string()),
  commodity: z.string(),
  quantity: z.number(),
  unit: harvestUnitEnum,
  quality: harvestQualityEnum.nullable(),
  price: z.number().nullable(),
  notes: z.string().nullable(),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string())
})

export type CreateHarvestDto = z.infer<typeof createHarvestSchema>
export type UpdateHarvestDto = z.infer<typeof updateHarvestSchema>
export type HarvestResponseDto = z.infer<typeof harvestResponseSchema>
