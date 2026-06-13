import { describe, it, expect } from 'vitest'
import { Hono } from 'hono'
import { rateLimitMiddleware } from '../../middleware/ratelimit.middleware.js'

describe('Rate Limit Middleware', () => {
  it('should return 429 after limit is exceeded', async () => {
    const testApp = new Hono()
    // In test env, limit is 10
    testApp.use('*', rateLimitMiddleware)
    testApp.get('/', (c) => c.text('ok'))

    let lastStatus = 200
    let lastBody: any = null

    // Request 11 times
    for (let i = 0; i < 11; i++) {
      const req = new Request('http://localhost/', {
        headers: new Headers({ 'x-forwarded-for': '1.2.3.4' })
      })
      const res = await testApp.fetch(req)
      lastStatus = res.status
      if (res.status === 429) {
        lastBody = await res.json()
      }
    }

    expect(lastStatus).toBe(429)
    expect(lastBody).toEqual({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests',
        details: {
          retryAfter: expect.any(String) // it might be null or string based on res header
        }
      }
    })
  })
})
