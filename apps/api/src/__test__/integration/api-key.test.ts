import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import { serve } from '@hono/node-server'
import { app } from '../../app.js'

describe('API Key Middleware', () => {
  const server = serve({ fetch: app.fetch, port: 0 })
  let originalRequireApiKey: string | undefined
  let originalApiKey: string | undefined

  beforeAll(() => {
    originalRequireApiKey = process.env.REQUIRE_API_KEY_IN_TEST
    originalApiKey = process.env.API_KEY

    process.env.REQUIRE_API_KEY_IN_TEST = 'true'
    process.env.API_KEY = 'test_valid_key'
  })

  afterAll(() => {
    process.env.REQUIRE_API_KEY_IN_TEST = originalRequireApiKey
    process.env.API_KEY = originalApiKey
    server.close()
  })

  it('should return 401 Unauthorized if x-api-key header is missing', async () => {
    // We can use any /api/v1 route, e.g., /api/v1/openapi or a public route
    // Even if it's protected by other auth, the API key middleware should intercept first
    const res = await request(server).get('/api/v1/public/fields')

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHORIZED_CLIENT')
    expect(res.body.error.message).toBe('Missing or invalid API key')
  })

  it('should return 401 Unauthorized if x-api-key header is invalid', async () => {
    const res = await request(server)
      .get('/api/v1/public/fields')
      .set('x-api-key', 'invalid_key')

    expect(res.status).toBe(401)
    expect(res.body.error.code).toBe('UNAUTHORIZED_CLIENT')
    expect(res.body.error.message).toBe('Missing or invalid API key')
  })

  it('should proceed if x-api-key header is valid', async () => {
    const res = await request(server)
      .get('/api/v1/public/fields')
      .set('x-api-key', 'test_valid_key')

    // If it proceeds, it might return 200 or 400 depending on other factors,
    // but definitely NOT 401 with UNAUTHORIZED_CLIENT from the API key middleware.
    // In public-fields, GET /api/v1/public/fields returns 200 with paginated data.
    expect(res.status).not.toBe(401)
    
    if (res.status === 200) {
      expect(res.body).toHaveProperty('data')
      expect(res.body).toHaveProperty('meta')
    }
  })
})
