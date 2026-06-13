import { z } from 'zod'

export const farmerDashboardResponseSchema = z.object({
  fieldsOverview: z.object({
    totalCount: z.number(),
    totalAreaHectare: z.number(),
  }),
  harvestsOverview: z.object({
    totalRecords: z.number(),
    totalQuantityKilograms: z.number(),
  }),
  topCommodities: z.array(z.object({
    commodity: z.string(),
    totalQuantity: z.number()
  }))
})

export const adminDashboardResponseSchema = z.object({
  usersOverview: z.object({
    totalFarmers: z.number(),
  }),
  fieldsOverview: z.object({
    totalCount: z.number(),
    totalAreaHectare: z.number(),
  }),
  harvestsOverview: z.object({
    totalRecords: z.number(),
    totalQuantityKilograms: z.number(),
  }),
  topCommodities: z.array(z.object({
    commodity: z.string(),
    totalQuantity: z.number()
  }))
})
