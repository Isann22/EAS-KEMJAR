import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import request from 'supertest'
import { serve } from '@hono/node-server'
import { app } from '../../app.js'
import prisma from '../../lib/db.js'
import { signAccessToken } from '../../lib/jwt.js'
import bcrypt from 'bcrypt'

describe('Dashboard Routes Integration', () => {
  const server = serve({ fetch: app.fetch, port: 0 })

  let adminToken: string
  let farmer1Token: string
  let farmer2Token: string

  beforeEach(async () => {
    const password = await bcrypt.hash('password123', 10)
    
    const admin = await prisma.user.create({
      data: { name: 'Admin', email: 'admin@jejaktani.id', password, role: 'ADMIN' }
    })
    adminToken = signAccessToken({ sub: admin.id, role: 'ADMIN' })

    const farmer1 = await prisma.user.create({
      data: { name: 'Farmer 1', email: 'farmer1@jejaktani.id', password, role: 'PETANI' }
    })
    farmer1Token = signAccessToken({ sub: farmer1.id, role: 'PETANI' })

    const farmer2 = await prisma.user.create({
      data: { name: 'Farmer 2', email: 'farmer2@jejaktani.id', password, role: 'PETANI' }
    })
    farmer2Token = signAccessToken({ sub: farmer2.id, role: 'PETANI' })

    const field1 = await prisma.field.create({
      data: { farmerId: farmer1.id, name: 'Lahan 1', area: 1, areaUnit: 'HECTARE', province: 'JABAR', city: 'BANDUNG' }
    })

    const field2 = await prisma.field.create({
      data: { farmerId: farmer2.id, name: 'Lahan 2', area: 5000, areaUnit: 'METER_SQUARE', province: 'JATENG', city: 'SEMARANG' }
    })

    await prisma.harvest.createMany({
      data: [
        { fieldId: field1.id, date: new Date(), commodity: 'Jagung', quantity: 10, unit: 'TON' },
        { fieldId: field2.id, date: new Date(), commodity: 'Jagung', quantity: 500, unit: 'KILOGRAM' }
      ]
    })
  })

  afterEach(async () => {
    await prisma.harvest.deleteMany()
    await prisma.field.deleteMany()
    await prisma.user.deleteMany()
    server.close()
  })

  describe('Farmer Dashboard Routes', () => {
    it('GET /api/v1/farmer/dashboard - should get farmer metrics only', async () => {
      const res = await request(server)
        .get('/api/v1/farmer/dashboard')
        .set('Authorization', `Bearer ${farmer1Token}`)
      
      expect(res.status).toBe(200)
      expect(res.body.data.fieldsOverview.totalCount).toBe(1)
      expect(res.body.data.fieldsOverview.totalAreaHectare).toBe(1)
      expect(res.body.data.harvestsOverview.totalRecords).toBe(1)
      expect(res.body.data.harvestsOverview.totalQuantityKilograms).toBe(10000) // 10 TON
    })

    it('GET /api/v1/farmer/dashboard - should forbid admin access', async () => {
      const res = await request(server)
        .get('/api/v1/farmer/dashboard')
        .set('Authorization', `Bearer ${adminToken}`)
      
      expect(res.status).toBe(403)
    })
  })

  describe('Admin Dashboard Routes', () => {
    it('GET /api/v1/admin/dashboard - should get platform metrics', async () => {
      const res = await request(server)
        .get('/api/v1/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`)
      
      expect(res.status).toBe(200)
      expect(res.body.data.usersOverview.totalFarmers).toBe(2)
      expect(res.body.data.fieldsOverview.totalCount).toBe(2)
      expect(res.body.data.fieldsOverview.totalAreaHectare).toBe(1.5) // 1 HA + 5000 M2
      expect(res.body.data.harvestsOverview.totalRecords).toBe(2)
      expect(res.body.data.harvestsOverview.totalQuantityKilograms).toBe(10500) // 10 TON + 500 KG
      expect(res.body.data.topCommodities).toHaveLength(1)
      expect(res.body.data.topCommodities[0].commodity).toBe('Jagung')
    })

    it('GET /api/v1/admin/dashboard - should forbid farmer access', async () => {
      const res = await request(server)
        .get('/api/v1/admin/dashboard')
        .set('Authorization', `Bearer ${farmer1Token}`)
      
      expect(res.status).toBe(403)
    })
  })
})
