import { rateLimiter } from 'hono-rate-limiter'
import { logger } from '../lib/logger.js'

const isProd = process.env.NODE_ENV === 'production'

export const rateLimitMiddleware = rateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: isProd ? 100 : 100,
  standardHeaders: 'draft-6',
  keyGenerator: (c) => {
    const forwardedFor = c.req.header('x-forwarded-for')
    if (forwardedFor) {
      return forwardedFor.split(',')[0].trim()
    }
    return c.req.header('x-real-ip') || ''
  },
  handler: async (c, _, options) => {
    const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown'
    logger.warn({ event: 'rate_limit.exceeded', ip, path: c.req.path }, 'Rate limit exceeded')
    
    return c.json(
      {
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests',
          details: {
            retryAfter: c.res.headers.get('Retry-After')
          }
        }
      },
      429,
    )
  },
})
