import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { serve } from '@hono/node-server'
import { app } from '../../app.js'
import prisma from '../../lib/db.js'
import bcrypt from 'bcrypt'
import { signAccessToken } from '../../lib/jwt.js'

describe('Admin Fields Routes (Real DB)', () => {
  const server = serve({ fetch: app.fetch, port: 0 })
  let adminToken: string
  let farmerToken: string

  beforeEach(async () => {
    const admin = await prisma.user.create({
      data: {
        name: 'Admin Test',
        email: 'admin_test@jejaktani.id',
        password: await bcrypt.hash('password123', 10),
        role: 'ADMIN'
      }
    })
    adminToken = signAccessToken({ sub: admin.id, role: 'ADMIN' })

    const farmer = await prisma.user.create({
      data: {
        name: 'Farmer Test',
        email: 'farmer_test@jejaktani.id',
        password: await bcrypt.hash('password123', 10),
        role: 'PETANI'
      }
    })
    farmerToken = signAccessToken({ sub: farmer.id, role: 'PETANI' })

    await prisma.field.create({
      data: {
        farmerId: farmer.id,
        name: 'Admin View Lahan',
        area: 5,
        areaUnit: 'HECTARE',
        province: 'JAWA TIMUR',
        city: 'MALANG'
      }
    })
  })

  afterAll(() => {
    server.close()
  })

  describe('GET /api/v1/admin/fields', () => {
    it('should return 401 if no token', async () => {
      const res = await request(server)
        .get('/api/v1/admin/fields')
      
      expect(res.status).toBe(401)
    })

    it('should return 403 if role is not admin', async () => {
      const res = await request(server)
        .get('/api/v1/admin/fields')
        .set('Authorization', `Bearer ${farmerToken}`)
        .set('Origin', 'http://127.0.0.1')
      
      expect(res.status).toBe(403)
    })

    it('should return 200 with fields if admin', async () => {
      const res = await request(server)
        .get('/api/v1/admin/fields?page=1&limit=20')
        .set('Authorization', `Bearer ${adminToken}`)
      
      expect(res.status).toBe(200)
      expect(res.body.data.length).toBeGreaterThanOrEqual(1)
      expect(res.body.data[0].name).toBe('Admin View Lahan')
      expect(res.body.data[0].farmer.name).toBe('Farmer Test')
    })
  })
})
