import prisma from '../../lib/db.js'
import type { CreateHarvestDto, UpdateHarvestDto } from './harvests.schema.js'

/**
 * Ensures the field belongs to the farmer
 */
async function ensureFieldOwnership(fieldId: string, farmerId: string) {
  const field = await prisma.field.findUnique({
    where: { id: fieldId }
  })
  
  if (!field) {
    throw { reason: 'field_not_found', message: 'Lahan tidak ditemukan' }
  }

  if (field.farmerId !== farmerId) {
    throw { reason: 'forbidden', message: 'Anda tidak memiliki akses ke lahan ini' }
  }

  return field
}

export async function createHarvest(farmerId: string, data: CreateHarvestDto) {
  await ensureFieldOwnership(data.fieldId, farmerId)

  const harvest = await prisma.harvest.create({
    data: {
      ...data,
      date: new Date(data.date)
    }
  })

  return harvest
}

export async function getHarvestsByFarmerId(farmerId: string, page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit

  const [harvests, total] = await Promise.all([
    prisma.harvest.findMany({
      where: {
        field: { farmerId }
      },
      skip,
      take: limit,
      orderBy: { date: 'desc' },
      include: {
        field: {
          select: { name: true }
        }
      }
    }),
    prisma.harvest.count({
      where: {
        field: { farmerId }
      }
    })
  ])

  return {
    data: harvests,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
}

export async function getHarvestByIdAndFarmerId(id: string, farmerId: string) {
  const harvest = await prisma.harvest.findFirst({
    where: {
      id,
      field: { farmerId }
    },
    include: {
      field: {
        select: { name: true }
      }
    }
  })

  if (!harvest) {
    throw { reason: 'harvest_not_found', message: 'Catatan panen tidak ditemukan' }
  }

  return harvest
}

export async function updateHarvest(id: string, farmerId: string, data: UpdateHarvestDto) {
  // Verify existence and ownership
  await getHarvestByIdAndFarmerId(id, farmerId)

  const harvest = await prisma.harvest.update({
    where: { id },
    data: {
      ...data,
      date: data.date ? new Date(data.date) : undefined
    }
  })

  return harvest
}

export async function deleteHarvest(id: string, farmerId: string) {
  // Verify existence and ownership
  await getHarvestByIdAndFarmerId(id, farmerId)

  await prisma.harvest.delete({
    where: { id }
  })
}

export async function getAllHarvestsForAdmin(page: number = 1, limit: number = 20, fieldId?: string) {
  const skip = (page - 1) * limit
  
  const whereClause = fieldId ? { fieldId } : {}

  const [harvests, total] = await Promise.all([
    prisma.harvest.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: { date: 'desc' },
      include: {
        field: {
          select: { 
            name: true,
            farmer: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        }
      }
    }),
    prisma.harvest.count({ where: whereClause })
  ])

  return {
    data: harvests,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
}
