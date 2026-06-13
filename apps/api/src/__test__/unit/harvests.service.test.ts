import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { 
  createHarvest, 
  getHarvestsByFarmerId, 
  getHarvestByIdAndFarmerId, 
  updateHarvest, 
  deleteHarvest,
  getAllHarvestsForAdmin
} from '../../features/harvests/harvests.service.js'
import prisma from '../../lib/db.js'
import bcrypt from 'bcrypt'

describe('Harvests Service (Real DB)', () => {
  let farmerId: string
  let fieldId: string
  let otherFarmerId: string
  let otherFieldId: string

  beforeEach(async () => {
    // 1. Create farmers
    const user = await prisma.user.create({
      data: {
        name: 'Harvest Farmer',
        email: 'harvestfarmer@jejaktani.id',
        password: await bcrypt.hash('password', 10),
        role: 'PETANI'
      }
    })
    farmerId = user.id

    const otherUser = await prisma.user.create({
      data: {
        name: 'Other Farmer',
        email: 'otherfarmer@jejaktani.id',
        password: await bcrypt.hash('password', 10),
        role: 'PETANI'
      }
    })
    otherFarmerId = otherUser.id

    // 2. Create fields
    const field = await prisma.field.create({
      data: {
        farmerId,
        name: 'Lahan Jagung',
        area: 2,
        areaUnit: 'HECTARE',
        province: 'JATIM',
        city: 'MALANG'
      }
    })
    fieldId = field.id

    const otherField = await prisma.field.create({
      data: {
        farmerId: otherFarmerId,
        name: 'Lahan Padi',
        area: 1,
        areaUnit: 'HECTARE',
        province: 'JATIM',
        city: 'MALANG'
      }
    })
    otherFieldId = otherField.id
  })

  afterEach(async () => {
    // Clean up in reverse dependency order (Cascades should handle it, but being explicit is safer)
    await prisma.harvest.deleteMany()
    await prisma.field.deleteMany()
    await prisma.user.deleteMany()
  })

  describe('createHarvest', () => {
    it('should create a harvest record', async () => {
      const res = await createHarvest(farmerId, { 
        fieldId, 
        date: '2026-06-01', 
        commodity: 'Jagung', 
        quantity: 5, 
        unit: 'TON',
        quality: 'GRADE_A' 
      })
      
      expect(res.id).toBeDefined()
      expect(res.commodity).toBe('Jagung')
      expect(res.quantity).toBe(5)
      expect(res.unit).toBe('TON')
    })

    it('should throw forbidden if field belongs to another farmer', async () => {
      await expect(
        createHarvest(farmerId, { 
          fieldId: otherFieldId, 
          date: '2026-06-01', 
          commodity: 'Jagung', 
          quantity: 5,
          unit: 'KILOGRAM'
        })
      ).rejects.toEqual({ reason: 'forbidden', message: 'Anda tidak memiliki akses ke lahan ini' })
    })

    it('should throw field_not_found if field does not exist', async () => {
      await expect(
        createHarvest(farmerId, { 
          fieldId: '00000000-0000-0000-0000-000000000000', 
          date: '2026-06-01', 
          commodity: 'Jagung', 
          quantity: 5,
          unit: 'KILOGRAM'
        })
      ).rejects.toEqual({ reason: 'field_not_found', message: 'Lahan tidak ditemukan' })
    })
  })

  describe('getHarvestsByFarmerId', () => {
    it('should return paginated harvests', async () => {
      await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      await createHarvest(farmerId, { fieldId, date: '2026-06-15', commodity: 'Kedelai', quantity: 2, unit: 'KILOGRAM' })

      const res = await getHarvestsByFarmerId(farmerId)
      expect(res.data).toHaveLength(2)
      expect(res.meta.total).toBe(2)
      // Sorted desc by date
      expect(res.data[0].commodity).toBe('Kedelai')
      expect(res.data[1].commodity).toBe('Jagung')
    })
  })

  describe('getHarvestByIdAndFarmerId', () => {
    it('should return harvest if it belongs to farmer', async () => {
      const harvest = await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      
      const res = await getHarvestByIdAndFarmerId(harvest.id, farmerId)
      expect(res.id).toBe(harvest.id)
    })

    it('should throw harvest_not_found if accessed by another farmer', async () => {
      const harvest = await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      
      await expect(
        getHarvestByIdAndFarmerId(harvest.id, otherFarmerId)
      ).rejects.toEqual({ reason: 'harvest_not_found', message: 'Catatan panen tidak ditemukan' })
    })
  })

  describe('updateHarvest', () => {
    it('should update harvest record', async () => {
      const harvest = await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      
      const res = await updateHarvest(harvest.id, farmerId, { quantity: 10, notes: 'Panen raya' })
      expect(res.quantity).toBe(10)
      expect(res.notes).toBe('Panen raya')
      expect(res.commodity).toBe('Jagung') // Unchanged
    })

    it('should throw harvest_not_found if updating another farmers harvest', async () => {
      const harvest = await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      
      await expect(
        updateHarvest(harvest.id, otherFarmerId, { quantity: 10 })
      ).rejects.toEqual({ reason: 'harvest_not_found', message: 'Catatan panen tidak ditemukan' })
    })
  })

  describe('deleteHarvest', () => {
    it('should delete harvest record', async () => {
      const harvest = await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      
      await deleteHarvest(harvest.id, farmerId)
      
      const check = await prisma.harvest.findUnique({ where: { id: harvest.id } })
      expect(check).toBeNull()
    })

    it('should throw harvest_not_found if deleting another farmers harvest', async () => {
      const harvest = await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      
      await expect(
        deleteHarvest(harvest.id, otherFarmerId)
      ).rejects.toEqual({ reason: 'harvest_not_found', message: 'Catatan panen tidak ditemukan' })
    })
  })

  describe('getAllHarvestsForAdmin', () => {
    it('should return all harvests with pagination and relations', async () => {
      await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      await createHarvest(otherFarmerId, { fieldId: otherFieldId, date: '2026-06-02', commodity: 'Padi', quantity: 8, unit: 'KILOGRAM' })

      const res = await getAllHarvestsForAdmin(1, 10)
      
      expect(res.data).toHaveLength(2)
      expect(res.meta.total).toBe(2)
      // Sorted desc by date
      expect(res.data[0].commodity).toBe('Padi')
      expect(res.data[0].field.farmer.name).toBe('Other Farmer')
      expect(res.data[1].commodity).toBe('Jagung')
      expect(res.data[1].field.farmer.name).toBe('Harvest Farmer')
    })
    
    it('should filter by fieldId if provided', async () => {
      await createHarvest(farmerId, { fieldId, date: '2026-06-01', commodity: 'Jagung', quantity: 5, unit: 'KILOGRAM' })
      await createHarvest(otherFarmerId, { fieldId: otherFieldId, date: '2026-06-02', commodity: 'Padi', quantity: 8, unit: 'KILOGRAM' })

      const res = await getAllHarvestsForAdmin(1, 10, otherFieldId)
      
      expect(res.data).toHaveLength(1)
      expect(res.data[0].commodity).toBe('Padi')
    })
  })
})
