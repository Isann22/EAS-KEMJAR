import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { serve } from '@hono/node-server'
import { app } from '../../app.js'
import prisma from '../../lib/db.js'
import bcrypt from 'bcrypt'

describe('Public Fields Routes (Real DB)', () => {
  const server = serve({ fetch: app.fetch, port: 0 })

  beforeEach(async () => {
    const farmer = await prisma.user.create({
      data: {
        name: 'Farmer Public Test',
        email: 'farmer_public@jejaktani.id',
        password: await bcrypt.hash('password123', 10),
        role: 'PETANI'
      }
    })

    await prisma.field.createMany({
      data: [
        { farmerId: farmer.id, name: 'Lahan 1', area: 10, areaUnit: 'HECTARE', province: 'JAWA BARAT', city: 'BANDUNG' },
        { farmerId: farmer.id, name: 'Lahan 2', area: 10000, areaUnit: 'METER_SQUARE', province: 'JAWA BARAT', city: 'BANDUNG' }
      ]
    })
  })

  afterAll(() => {
    server.close()
  })

  describe('GET /api/v1/public/fields', () => {
    it('should return paginated fields list', async () => {
      const res = await request(server)
        .get('/api/v1/public/fields?page=1&limit=1')
      
      expect(res.status).toBe(200)
      expect(res.body.data.length).toBe(1)
      expect(res.body.meta.total).toBeGreaterThanOrEqual(2)
      expect(res.body.data[0].farmer.name).toBe('Farmer Public Test')
    })

    it('should filter fields by query and province', async () => {
      const res = await request(server)
        .get('/api/v1/public/fields?q=Lahan%201&province=JAWA%20BARAT')
      
      expect(res.status).toBe(200)
      expect(res.body.data.length).toBe(1)
      expect(res.body.data[0].name).toBe('Lahan 1')
    })
  })

  describe('GET /api/v1/public/fields/statistics', () => {
    it('should return aggregated statistics', async () => {
      const res = await request(server)
        .get('/api/v1/public/fields/statistics')
      
      expect(res.status).toBe(200)
      expect(res.body.data.length).toBeGreaterThanOrEqual(1)
      const jabar = res.body.data.find((d: any) => d.province === 'JAWA BARAT')
      expect(jabar.totalAreaHectare).toBe(11) // 10 + 1
      expect(jabar.totalFields).toBe(2)
    })
  })
})
