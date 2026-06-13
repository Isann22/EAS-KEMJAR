import { Context } from 'hono'
import type { Next } from 'hono'
import { getAccessToken, verifyToken } from '../lib/jwt.js'
import type { JwtPayload } from '../lib/jwt.js'
import { logger } from '../lib/logger.js'

declare module 'hono' {
  interface ContextVariableMap {
    user: JwtPayload
  }
}

export const authMiddleware = (userType?: 'client' | 'admin') => {
  return async (c: Context, next: Next) => {
    const accessToken = getAccessToken(c)
    // Get IP address for logging (Hono typically gets it from req headers like x-forwarded-for or directly from conn info if available)
    const ip = c.req.header('x-forwarded-for') || 'unknown'

    if (!accessToken) {
      logger.warn({ event: 'auth.unauthorized', reason: 'token_missing', ip }, 'Authentication token is missing')
      return c.json({ error: 'AUTH_TOKEN_MISSING', message: 'Unauthorized' }, 401)
    }

    let payload: JwtPayload
    try {
      payload = verifyToken(accessToken)
    } catch (err) {
      logger.warn({ event: 'auth.unauthorized', reason: 'token_invalid_or_expired', ip }, 'Authentication token is invalid')
      return c.json({ error: 'AUTH_TOKEN_INVALID', message: 'Invalid or expired token' }, 401)
    }

    if (userType) {
      const requiredRole = userType === 'admin' ? 'ADMIN' : 'PETANI'
      if (payload.role !== requiredRole) {
        logger.warn(
          { event: 'auth.forbidden', userId: payload.sub, requiredRole, userRole: payload.role, ip },
          'User role is not authorized for this endpoint'
        )
        return c.json(
          { error: 'AUTH_FORBIDDEN', message: `${requiredRole} access required` },
          403
        )
      }
    }

    // Set user context
    c.set('user', {
      sub: payload.sub,
      role: payload.role,
      iat: payload.iat,
      exp: payload.exp
    })

    await next()
  }
}
