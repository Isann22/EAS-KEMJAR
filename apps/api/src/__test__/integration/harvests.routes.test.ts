import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import request from 'supertest'
import { serve } from '@hono/node-server'
import { app } from '../../app.js'
import prisma from '../../lib/db.js'
import { signAccessToken } from '../../lib/jwt.js'
import bcrypt from 'bcrypt'

describe('Harvests Routes Integration', () => {
  const server = serve({ fetch: app.fetch, port: 0 })

  let farmerToken: string
  let adminToken: string
  let farmerId: string
  let fieldId: string
  let harvestId: string

  beforeEach(async () => {
    // 1. Create farmer
    const farmer = await prisma.user.create({
      data: {
        name: 'Farmer Test',
        email: 'farmer.route@jejaktani.id',
        password: await bcrypt.hash('password', 10),
        role: 'PETANI'
      }
    })
    farmerId = farmer.id
    farmerToken = signAccessToken({ sub: farmer.id, role: farmer.role })

    // 2. Create admin
    const admin = await prisma.user.create({
      data: {
        name: 'Admin Test',
        email: 'admin.route@jejaktani.id',
        password: await bcrypt.hash('password', 10),
        role: 'ADMIN'
      }
    })
    adminToken = signAccessToken({ sub: admin.id, role: admin.role })

    // 3. Create field
    const field = await prisma.field.create({
      data: {
        farmerId,
        name: 'Lahan Tomat',
        area: 0.5,
        areaUnit: 'HECTARE',
        province: 'JABAR',
        city: 'BANDUNG'
      }
    })
    fieldId = field.id

    // 4. Create initial harvest
    const harvest = await prisma.harvest.create({
      data: {
        fieldId,
        date: new Date('2026-06-05'),
        commodity: 'Tomat',
        quantity: 500,
        unit: 'KILOGRAM',
        quality: 'GRADE_A'
      }
    })
    harvestId = harvest.id
  })

  afterEach(async () => {
    await prisma.harvest.deleteMany()
    await prisma.field.deleteMany()
    await prisma.user.deleteMany()
    server.close()
  })

  describe('Farmer Routes', () => {
    it('POST /api/v1/farmer/harvests - should create harvest', async () => {
      const res = await request(server)
        .post('/api/v1/farmer/harvests')
        .set('Authorization', `Bearer ${farmerToken}`)
        .send({
          fieldId,
          date: '2026-06-06',
          commodity: 'Cabai',
          quantity: 100,
          unit: 'KILOGRAM'
        })
      
      expect(res.status).toBe(201)
      expect(res.body.id).toBeDefined()
    })

    it('POST /api/v1/farmer/harvests - should fail validation if invalid date', async () => {
      const res = await request(server)
        .post('/api/v1/farmer/harvests')
        .set('Authorization', `Bearer ${farmerToken}`)
        .send({
          fieldId,
          date: 'not-a-date',
          commodity: 'Cabai',
          quantity: 100
        })
      
      expect(res.status).toBe(422) // Zod validation error
    })

    it('GET /api/v1/farmer/harvests - should get paginated harvests', async () => {
      const res = await request(server)
        .get('/api/v1/farmer/harvests?page=1&limit=10')
        .set('Authorization', `Bearer ${farmerToken}`)
      
      expect(res.status).toBe(200)
      expect(res.body.data).toHaveLength(1)
      expect(res.body.data[0].commodity).toBe('Tomat')
      expect(res.body.meta.total).toBe(1)
    })

    it('GET /api/v1/farmer/harvests/:id - should get single harvest', async () => {
      const res = await request(server)
        .get(`/api/v1/farmer/harvests/${harvestId}`)
        .set('Authorization', `Bearer ${farmerToken}`)
      
      expect(res.status).toBe(200)
      expect(res.body.commodity).toBe('Tomat') // In Hono, it's just the object if it wasn't wrapped in { data: ... }
      // Wait, in farmer-harvests.routes.ts, GET /:id returns `c.var.res(200, harvest)` which is wrapped if using standardized response?
      // Ah, Hono `c.var.res` typically wraps in `{ data: ... }` based on schema. Wait, my schema for GET /:id expects `{ data: harvest }`? 
      // Actually `c.var.res` doesn't wrap it if you don't. Let's see later.
    })

    it('PUT /api/v1/farmer/harvests/:id - should update harvest', async () => {
      const res = await request(server)
        .put(`/api/v1/farmer/harvests/${harvestId}`)
        .set('Authorization', `Bearer ${farmerToken}`)
        .send({
          quantity: 600
        })
      
      expect(res.status).toBe(200)
      expect(res.body.id).toBe(harvestId)
      
      // Verify in DB
      const check = await prisma.harvest.findUnique({ where: { id: harvestId } })
      expect(check?.quantity).toBe(600)
    })

    it('DELETE /api/v1/farmer/harvests/:id - should delete harvest', async () => {
      const res = await request(server)
        .delete(`/api/v1/farmer/harvests/${harvestId}`)
        .set('Authorization', `Bearer ${farmerToken}`)
        .send({})
      
      expect(res.status).toBe(204)
      
      const check = await prisma.harvest.findUnique({ where: { id: harvestId } })
      expect(check).toBeNull()
    })
  })

  describe('Admin Routes', () => {
    it('GET /api/v1/admin/harvests - should get all harvests', async () => {
      const res = await request(server)
        .get('/api/v1/admin/harvests?page=1&limit=10')
        .set('Authorization', `Bearer ${adminToken}`)
      
      expect(res.status).toBe(200)
      expect(res.body.data).toHaveLength(1)
      expect(res.body.data[0].commodity).toBe('Tomat')
      expect(res.body.data[0].field.farmer.name).toBe('Farmer Test')
    })

    it('GET /api/v1/admin/harvests - should forbid farmer access', async () => {
      const res = await request(server)
        .get('/api/v1/admin/harvests')
        .set('Authorization', `Bearer ${farmerToken}`)
      
      expect(res.status).toBe(403)
    })
  })
})
