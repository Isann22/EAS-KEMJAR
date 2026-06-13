import { z } from 'zod'

// Base schema for Field + Farmer info
export const adminFieldSchema = z.object({
  id: z.string(),
  name: z.string(),
  area: z.number(),
  areaUnit: z.string(),
  province: z.string(),
  city: z.string(),
  soilType: z.string().nullable(),
  mainCommodity: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  farmer: z.object({
    name: z.string(),
    email: z.string(),
  })
})

export type AdminFieldResponse = z.infer<typeof adminFieldSchema>

// Base schema for Harvest + Field + Farmer info
export const adminHarvestSchema = z.object({
  id: z.string(),
  fieldId: z.string(),
  date: z.string(),
  commodity: z.string(),
  quantity: z.number(),
  unit: z.string(),
  quality: z.string().nullable(),
  price: z.number().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  field: z.object({
    name: z.string(),
    farmer: z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
    })
  })
})

export type AdminHarvestResponse = z.infer<typeof adminHarvestSchema>

// Dashboard Stats Schema
export const adminDashboardSchema = z.object({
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
    totalQuantity: z.number(),
  }))
})

export type AdminDashboardResponse = z.infer<typeof adminDashboardSchema>
