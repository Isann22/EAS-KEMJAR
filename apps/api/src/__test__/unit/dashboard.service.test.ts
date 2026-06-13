import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getFarmerDashboardMetrics, getAdminDashboardMetrics } from '../../features/dashboard/dashboard.service.js'
import prisma from '../../lib/db.js'

vi.mock('../../lib/db.js', () => ({
  default: {
    user: { count: vi.fn() },
    field: { count: vi.fn(), groupBy: vi.fn() },
    harvest: { count: vi.fn(), groupBy: vi.fn() },
  }
}))

describe('Dashboard Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getFarmerDashboardMetrics', () => {
    it('should aggregate metrics and normalize units for farmer', async () => {
      vi.mocked(prisma.field.count).mockResolvedValue(2)
      vi.mocked(prisma.field.groupBy).mockResolvedValue([
        { areaUnit: 'HECTARE', _sum: { area: 10 } } as any,
        { areaUnit: 'METER_SQUARE', _sum: { area: 50000 } } as any // 5 ha
      ])
      vi.mocked(prisma.harvest.count).mockResolvedValue(3)
      vi.mocked(prisma.harvest.groupBy).mockResolvedValue([
        { unit: 'TON', commodity: 'Jagung', _sum: { quantity: 2 } } as any, // 2000 kg
        { unit: 'KILOGRAM', commodity: 'Padi', _sum: { quantity: 500 } } as any
      ])

      const result = await getFarmerDashboardMetrics('farmer-1')
      
      expect(result.fieldsOverview.totalCount).toBe(2)
      expect(result.fieldsOverview.totalAreaHectare).toBe(15) // 10 + 5
      expect(result.harvestsOverview.totalRecords).toBe(3)
      expect(result.harvestsOverview.totalQuantityKilograms).toBe(2500) // 2000 + 500
      
      // topCommodities should combine and sort
      expect(result.topCommodities).toHaveLength(2)
      expect(result.topCommodities[0].commodity).toBe('Jagung')
      expect(result.topCommodities[0].totalQuantity).toBe(2000)
    })
  })

  describe('getAdminDashboardMetrics', () => {
    it('should aggregate metrics across all users', async () => {
      vi.mocked(prisma.user.count).mockResolvedValue(10)
      vi.mocked(prisma.field.count).mockResolvedValue(15)
      vi.mocked(prisma.field.groupBy).mockResolvedValue([
        { areaUnit: 'HECTARE', _sum: { area: 100 } } as any
      ])
      vi.mocked(prisma.harvest.count).mockResolvedValue(40)
      vi.mocked(prisma.harvest.groupBy).mockResolvedValue([
        { unit: 'KILOGRAM', commodity: 'Kedelai', _sum: { quantity: 100 } } as any
      ])

      const result = await getAdminDashboardMetrics()
      
      expect(result.usersOverview.totalFarmers).toBe(10)
      expect(result.fieldsOverview.totalCount).toBe(15)
      expect(result.fieldsOverview.totalAreaHectare).toBe(100)
      expect(result.harvestsOverview.totalRecords).toBe(40)
      expect(result.harvestsOverview.totalQuantityKilograms).toBe(100)
      expect(result.topCommodities[0].commodity).toBe('Kedelai')
    })
  })
})
