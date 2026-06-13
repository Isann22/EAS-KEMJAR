import prisma from '../../lib/db.js'
import type { CreateFieldRequest, UpdateFieldRequest } from './fields.schema.js'

export const createField = async (farmerId: string, data: CreateFieldRequest) => {
  return prisma.field.create({
    data: {
      farmerId,
      name: data.name,
      area: data.area,
      areaUnit: data.areaUnit,
      province: data.province,
      city: data.city,
      soilType: data.soilType,
      mainCommodity: data.mainCommodity,
    }
  })
}

export const getFieldsByFarmerId = async (farmerId: string) => {
  return prisma.field.findMany({
    where: { farmerId },
    orderBy: { createdAt: 'desc' }
  })
}

export const getFieldByIdAndFarmerId = async (id: string, farmerId: string) => {
  const field = await prisma.field.findFirst({
    where: { id, farmerId }
  })
  if (!field) {
    throw { reason: 'field_not_found', message: 'Field not found' }
  }
  return field
}

export const updateField = async (id: string, farmerId: string, data: UpdateFieldRequest) => {
  await getFieldByIdAndFarmerId(id, farmerId) // check ownership
  
  return prisma.field.update({
    where: { id },
    data
  })
}

export const deleteField = async (id: string, farmerId: string) => {
  await getFieldByIdAndFarmerId(id, farmerId) // check ownership
  
  await prisma.field.delete({
    where: { id }
  })
}

export const getAllFieldsForAdmin = async (page = 1, limit = 20) => {
  const skip = (page - 1) * limit
  const [data, total] = await Promise.all([
    prisma.field.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        farmer: {
          select: { name: true, email: true }
        }
      }
    }),
    prisma.field.count()
  ])
  return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

export const getAllFieldsPublic = async (page = 1, limit = 20, q?: string, province?: string) => {
  const skip = (page - 1) * limit
  
  const where: any = {}
  if (q) {
    where.name = { contains: q, mode: 'insensitive' }
  }
  if (province) {
    where.province = { equals: province, mode: 'insensitive' }
  }

  const [data, total] = await Promise.all([
    prisma.field.findMany({
      skip,
      take: limit,
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        area: true,
        areaUnit: true,
        province: true,
        city: true,
        soilType: true,
        mainCommodity: true,
        createdAt: true,
        updatedAt: true,
        farmer: {
          select: { name: true } // Hide email for public
        }
      }
    }),
    prisma.field.count()
  ])
  return { data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } }
}

export const getFieldStatisticsByProvince = async () => {
  const stats = await prisma.field.groupBy({
    by: ['province', 'areaUnit'],
    _sum: {
      area: true
    },
    _count: {
      id: true
    }
  })

  // Normalize area to Hectare for aggregation
  const groupedByProvince: Record<string, { totalAreaHectare: number, totalFields: number }> = {}
  
  for (const stat of stats) {
    const { province, areaUnit, _sum, _count } = stat
    let areaInHectare = _sum.area || 0
    
    if (areaUnit === 'METER_SQUARE') {
      areaInHectare = areaInHectare / 10000
    }
    
    if (!groupedByProvince[province]) {
      groupedByProvince[province] = { totalAreaHectare: 0, totalFields: 0 }
    }
    
    groupedByProvince[province].totalAreaHectare += areaInHectare
    groupedByProvince[province].totalFields += _count.id
  }
  
  return Object.entries(groupedByProvince).map(([province, data]) => ({
    province,
    ...data
  }))
}
