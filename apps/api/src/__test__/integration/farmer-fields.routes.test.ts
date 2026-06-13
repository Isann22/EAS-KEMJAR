import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import request from 'supertest'
import { serve } from '@hono/node-server'
import { app } from '../../app.js'
import prisma from '../../lib/db.js'
import bcrypt from 'bcrypt'
import { signAccessToken } from '../../lib/jwt.js'

describe('Farmer Fields Routes (Real DB)', () => {
  const server = serve({ fetch: app.fetch, port: 0 })
  let farmerToken: string
  let farmerId: string
  let testFieldId: string

  beforeEach(async () => {
    const user = await prisma.user.create({
      data: {
        name: 'Farmer Integration',
        email: 'farmer_int@jejaktani.id',
        password: await bcrypt.hash('password123', 10),
        role: 'PETANI'
      }
    })
    farmerId = user.id
    farmerToken = signAccessToken({ sub: farmerId, role: 'PETANI' })
    
    const field = await prisma.field.create({
      data: {
        farmerId,
        name: 'Lahan Integration',
        area: 1,
        areaUnit: 'HECTARE',
        province: 'JAWA BARAT',
        city: 'BANDUNG',
      }
    })
    testFieldId = field.id
  })

  afterAll(() => {
    server.close()
  })

  describe('POST /api/v1/farmer/fields', () => {
    it('should return 422 if body is invalid', async () => {
      const res = await request(server)
        .post('/api/v1/farmer/fields')
        .set('Authorization', `Bearer ${farmerToken}`)
        .send({ name: '' }) // invalid
      
      expect(res.status).toBe(422)
    })

    it('should return 201 if created successfully', async () => {
      const res = await request(server)
        .post('/api/v1/farmer/fields')
        .set('Authorization', `Bearer ${farmerToken}`)
        .send({ name: 'Lahan 1', area: 1, areaUnit: 'HECTARE', province: 'JAWA BARAT', city: 'BANDUNG' })
      
      expect(res.status).toBe(201)
      expect(res.body.data.name).toBe('Lahan 1')
    })
  })

  describe('GET /api/v1/farmer/fields', () => {
    it('should return 200 with list of fields', async () => {
      const res = await request(server)
        .get('/api/v1/farmer/fields')
        .set('Authorization', `Bearer ${farmerToken}`)
      
      expect(res.status).toBe(200)
      expect(res.body.data.length).toBeGreaterThanOrEqual(1)
      expect(res.body.data[0].name).toBe('Lahan Integration')
    })
  })

  describe('GET /api/v1/farmer/fields/:id', () => {
    it('should return 422 for invalid UUID', async () => {
      const res = await request(server)
        .get('/api/v1/farmer/fields/123')
        .set('Authorization', `Bearer ${farmerToken}`)

      expect(res.status).toBe(422)
    })

    it('should return 404 if field not found', async () => {
      const res = await request(server)
        .get('/api/v1/farmer/fields/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${farmerToken}`)
      
      expect(res.status).toBe(404)
    })

    it('should return 200 if field found', async () => {
      const res = await request(server)
        .get(`/api/v1/farmer/fields/${testFieldId}`)
        .set('Authorization', `Bearer ${farmerToken}`)
      
      expect(res.status).toBe(200)
      expect(res.body.data.id).toBe(testFieldId)
    })
  })

  describe('PUT /api/v1/farmer/fields/:id', () => {
    it('should return 200 after successful update', async () => {
      const res = await request(server)
        .put(`/api/v1/farmer/fields/${testFieldId}`)
        .set('Authorization', `Bearer ${farmerToken}`)
        .send({ name: 'Updated Lahan' })
      
      expect(res.status).toBe(200)
      expect(res.body.data.name).toBe('Updated Lahan')
    })
  })

  describe('DELETE /api/v1/farmer/fields/:id', () => {
    it('should return 204 after successful delete', async () => {
      const res = await request(server)
        .delete(`/api/v1/farmer/fields/${testFieldId}`)
        .set('Authorization', `Bearer ${farmerToken}`)
        .send({})
      
      expect(res.status).toBe(204)
    })
  })
})
