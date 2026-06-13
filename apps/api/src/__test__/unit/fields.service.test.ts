import { describe, it, expect, beforeEach } from 'vitest'
import { 
  createField, 
  getFieldsByFarmerId, 
  getFieldByIdAndFarmerId, 
  updateField, 
  deleteField, 
  getAllFieldsForAdmin,
  getFieldStatisticsByProvince,
  getAllFieldsPublic
} from '../../features/fields/fields.service.js'
import prisma from '../../lib/db.js'
import bcrypt from 'bcrypt'

describe('Fields Service (Real DB)', () => {
  let farmerId: string

  beforeEach(async () => {
    const user = await prisma.user.create({
      data: {
        name: 'Test Farmer',
        email: 'farmer@jejaktani.id',
        password: await bcrypt.hash('password', 10),
        role: 'PETANI'
      }
    })
    farmerId = user.id
  })

  describe('createField', () => {
    it('should create a field', async () => {
      const res = await createField(farmerId, { name: 'Lahan 1', area: 1, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })
      expect(res.id).toBeDefined()
      expect(res.name).toBe('Lahan 1')
      expect(res.farmerId).toBe(farmerId)
    })
  })

  describe('getFieldsByFarmerId', () => {
    it('should return fields', async () => {
      await createField(farmerId, { name: 'Lahan 1', area: 1, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })
      await createField(farmerId, { name: 'Lahan 2', area: 2, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })

      const res = await getFieldsByFarmerId(farmerId)
      expect(res).toHaveLength(2)
      expect(res[0].name).toBe('Lahan 2')
    })
  })

  describe('getFieldByIdAndFarmerId', () => {
    it('should return field if found', async () => {
      const field = await createField(farmerId, { name: 'Lahan 1', area: 1, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })
      const res = await getFieldByIdAndFarmerId(field.id, farmerId)
      expect(res.id).toBe(field.id)
    })

    it('should throw field_not_found if not found', async () => {
      await expect(getFieldByIdAndFarmerId('00000000-0000-0000-0000-000000000000', farmerId)).rejects.toEqual({ reason: 'field_not_found', message: 'Field not found' })
    })
  })

  describe('updateField', () => {
    it('should throw if not found', async () => {
      await expect(updateField('00000000-0000-0000-0000-000000000000', farmerId, {})).rejects.toEqual({ reason: 'field_not_found', message: 'Field not found' })
    })

    it('should update field', async () => {
      const field = await createField(farmerId, { name: 'Lahan 1', area: 1, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })
      const res = await updateField(field.id, farmerId, { name: 'Updated' })
      expect(res.name).toBe('Updated')
    })
  })

  describe('deleteField', () => {
    it('should throw if not found', async () => {
      await expect(deleteField('00000000-0000-0000-0000-000000000000', farmerId)).rejects.toEqual({ reason: 'field_not_found', message: 'Field not found' })
    })

    it('should delete field', async () => {
      const field = await createField(farmerId, { name: 'Lahan 1', area: 1, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })
      await deleteField(field.id, farmerId)
      const check = await prisma.field.findUnique({ where: { id: field.id } })
      expect(check).toBeNull()
    })
  })

  describe('getAllFieldsForAdmin', () => {
    it('should return paginated result', async () => {
      await createField(farmerId, { name: 'Lahan 1', area: 1, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })
      const res = await getAllFieldsForAdmin(1, 10)
      expect(res.data).toHaveLength(1)
      expect(res.meta.total).toBe(1)
      expect(res.meta.totalPages).toBe(1)
      expect(res.data[0].farmer.name).toBe('Test Farmer')
    })
  })

  describe('getAllFieldsPublic', () => {
    it('should return paginated result without farmer email', async () => {
      await createField(farmerId, { name: 'Lahan Public', area: 1, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })
      const res = await getAllFieldsPublic(1, 10)
      expect(res.data).toHaveLength(1)
      expect(res.meta.total).toBe(1)
      expect(res.data[0].farmer.name).toBe('Test Farmer')
      expect((res.data[0].farmer as any).email).toBeUndefined()
    })
  })

  describe('getFieldStatisticsByProvince', () => {
    it('should aggregate and convert METER_SQUARE to HECTARE', async () => {
      await createField(farmerId, { name: 'Lahan 1', area: 10, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' })
      await createField(farmerId, { name: 'Lahan 2', area: 20000, areaUnit: 'METER_SQUARE', province: 'JABAR', city: 'BANDUNG' })
      await createField(farmerId, { name: 'Lahan 3', area: 10000, areaUnit: 'METER_SQUARE', province: 'JATENG', city: 'SEMARANG' })
      
      const res = await getFieldStatisticsByProvince()
      expect(res).toHaveLength(2)
      
      const jabar = res.find(r => r.province === 'JABAR')
      expect(jabar?.totalAreaHectare).toBe(12) // 10 + (20000/10000)
      expect(jabar?.totalFields).toBe(2)

      const jateng = res.find(r => r.province === 'JATENG')
      expect(jateng?.totalAreaHectare).toBe(1)
      expect(jateng?.totalFields).toBe(1)
    })
  })
})
