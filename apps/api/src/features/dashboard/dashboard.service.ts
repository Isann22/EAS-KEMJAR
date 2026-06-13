import prisma from '../../lib/db.js'

function normalizeAreaToHectare(area: number, unit: string) {
  return unit === 'METER_SQUARE' ? area / 10000 : area
}

function normalizeWeightToKilograms(quantity: number, unit: string) {
  switch (unit) {
    case 'TON': return quantity * 1000
    case 'LITER': return quantity // approximation or business rule (1L = ~1kg)
    case 'PIECE': return quantity // cannot convert directly, fallback
    case 'KILOGRAM':
    default:
      return quantity
  }
}

export const getFarmerDashboardMetrics = async (farmerId: string) => {
  const [fieldsCount, fieldsAreaStats, harvestsCount, harvestsStats] = await Promise.all([
    prisma.field.count({ where: { farmerId } }),
    prisma.field.groupBy({
      by: ['areaUnit'],
      where: { farmerId },
      _sum: { area: true }
    }),
    prisma.harvest.count({ where: { field: { farmerId } } }),
    prisma.harvest.groupBy({
      by: ['unit'],
      where: { field: { farmerId } },
      _sum: { quantity: true }
    })
  ])

  const totalAreaHectare = fieldsAreaStats.reduce((acc, curr) => {
    return acc + normalizeAreaToHectare(curr._sum.area || 0, curr.areaUnit)
  }, 0)

  const totalQuantityKilograms = harvestsStats.reduce((acc, curr) => {
    return acc + normalizeWeightToKilograms(curr._sum.quantity || 0, curr.unit)
  }, 0)

  const topCommoditiesRaw = await prisma.harvest.groupBy({
    by: ['commodity', 'unit'],
    where: { field: { farmerId } },
    _sum: { quantity: true },
    orderBy: {
      _sum: { quantity: 'desc' }
    },
    take: 10
  })

  // Normalize commodities
  const commodityMap: Record<string, number> = {}
  for (const c of topCommoditiesRaw) {
    const qty = normalizeWeightToKilograms(c._sum.quantity || 0, c.unit)
    commodityMap[c.commodity] = (commodityMap[c.commodity] || 0) + qty
  }

  const topCommodities = Object.entries(commodityMap)
    .map(([commodity, totalQuantity]) => ({ commodity, totalQuantity }))
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, 5)

  return {
    fieldsOverview: {
      totalCount: fieldsCount,
      totalAreaHectare
    },
    harvestsOverview: {
      totalRecords: harvestsCount,
      totalQuantityKilograms
    },
    topCommodities
  }
}

export const getAdminDashboardMetrics = async () => {
  const [farmersCount, fieldsCount, fieldsAreaStats, harvestsCount, harvestsStats] = await Promise.all([
    prisma.user.count({ where: { role: 'PETANI' } }),
    prisma.field.count(),
    prisma.field.groupBy({
      by: ['areaUnit'],
      _sum: { area: true }
    }),
    prisma.harvest.count(),
    prisma.harvest.groupBy({
      by: ['unit'],
      _sum: { quantity: true }
    })
  ])

  const totalAreaHectare = fieldsAreaStats.reduce((acc, curr) => {
    return acc + normalizeAreaToHectare(curr._sum.area || 0, curr.areaUnit)
  }, 0)

  const totalQuantityKilograms = harvestsStats.reduce((acc, curr) => {
    return acc + normalizeWeightToKilograms(curr._sum.quantity || 0, curr.unit)
  }, 0)

  const topCommoditiesRaw = await prisma.harvest.groupBy({
    by: ['commodity', 'unit'],
    _sum: { quantity: true },
    orderBy: {
      _sum: { quantity: 'desc' }
    },
    take: 20
  })

  const commodityMap: Record<string, number> = {}
  for (const c of topCommoditiesRaw) {
    const qty = normalizeWeightToKilograms(c._sum.quantity || 0, c.unit)
    commodityMap[c.commodity] = (commodityMap[c.commodity] || 0) + qty
  }

  const topCommodities = Object.entries(commodityMap)
    .map(([commodity, totalQuantity]) => ({ commodity, totalQuantity }))
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, 5)

  return {
    usersOverview: {
      totalFarmers: farmersCount
    },
    fieldsOverview: {
      totalCount: fieldsCount,
      totalAreaHectare
    },
    harvestsOverview: {
      totalRecords: harvestsCount,
      totalQuantityKilograms
    },
    topCommodities
  }
}
