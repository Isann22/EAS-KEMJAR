import { describe, it, expect, afterAll } from 'vitest'
import request from 'supertest'
import { serve } from '@hono/node-server'
import { app } from '../../app.js'
import prisma from '../../lib/db.js'
import bcrypt from 'bcrypt'

describe('Auth Routes (Real DB)', () => {
  const server = serve({ fetch: app.fetch, port: 0 })

  afterAll(() => {
    server.close()
  })

  describe('POST /api/v1/auth/register', () => {
    it('should return 422 if body is invalid', async () => {
      const res = await request(server)
        .post('/api/v1/auth/register')
        .send({ email: 'not-an-email' })
      
      expect(res.status).toBe(422)
    })

    it('should return 201 if valid', async () => {
      const res = await request(server)
        .post('/api/v1/auth/register')
        .send({ name: 'Test', email: 'test_route@jejaktani.id', password: 'Password123!' })
      
      expect(res.status).toBe(201)
      expect(res.body.data.email).toBe('test_route@jejaktani.id')
    })
  })

  describe('POST /api/v1/auth/login', () => {
    it('should return 401 if credentials invalid', async () => {
      const res = await request(server)
        .post('/api/v1/auth/login')
        .send({ email: 'test_route@jejaktani.id', password: 'WrongPassword123!' })
      
      expect(res.status).toBe(401)
    })

    it('should return 200 and set cookies if valid', async () => {
      await prisma.user.create({
        data: {
          name: 'Login Test',
          email: 'logintest@jejaktani.id',
          password: await bcrypt.hash('Password123!', 10),
          role: 'PETANI'
        }
      })

      const res = await request(server)
        .post('/api/v1/auth/login')
        .send({ email: 'logintest@jejaktani.id', password: 'Password123!' })
      
      expect(res.status).toBe(200)
      expect(res.headers['set-cookie']).toBeDefined()
      expect(res.body.data.email).toBe('logintest@jejaktani.id')
    })
  })
})
