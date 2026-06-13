import { Hono } from 'hono'
import { openApi } from '../../lib/openapi.js'
import { z } from 'zod'
import { setCookie, deleteCookie, getCookie } from 'hono/cookie'
import { loginRequestSchema, registerRequestSchema } from './auth.schema.js'
import { loginUser, refreshAccessToken, registerUser } from './auth.service.js'
import { logger } from '../../lib/logger.js'

export const authRoutes = new Hono()

authRoutes.post('/register', openApi({
  tags: ['Auth'],
  request: {
    json: registerRequestSchema
  },
  responses: {
    201: z.object({ data: z.object({ email: z.email().meta({ example: 'petani@jejaktani.id' }) }) }),
    409: z.object({
      error: z.object({
        code: z.string(),
        message: z.string(),
        details: z.any().optional()
      })
    })
  }
}), async (c) => {
  const body = c.req.valid('json')
  const ip = c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'unknown'
  
  try {
    const { email } = await registerUser(body)
    
    logger.info({ event: 'auth.register.success', email, role: 'PETANI', ip }, 'User registered successfully')
    return c.var.res(201, { data: { email } })
  } catch (error: any) {
    if (error.reason === 'email_taken') {
      logger.warn({ event: 'auth.register.failure', email: body.email, reason: 'email_taken', ip }, 'Registration failed')
      return c.var.res(409, {
        error: {
          code: 'EMAIL_TAKEN',
          message: 'Email already registered'
        }
      })
    }
    throw error
  }
})

authRoutes.post('/login', openApi({
  tags: ['Auth'],
  request: {
    json: loginRequestSchema
  },
  responses: {
    200: z.object({ data: z.object({ email: z.email().meta({ example: 'email@jejaktani.id' }) }) }),
    401: z.object({ error: z.string() })
  }
}), async (c) => {
  const body = c.req.valid('json')
  const ip = c.req.header('x-forwarded-for') || 'unknown'
  
  try {
    const { user, accessToken, refreshToken } = await loginUser(body)
    
    setCookie(c, 'access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 15 * 60, // 15 min
      path: '/',
    })
    
    setCookie(c, 'refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/api/v1/auth/refresh',
    })
    
    logger.info({ event: 'auth.login.success', userId: user.id, role: user.role, ip }, 'User logged in successfully')
    return c.var.res(200, { data: { email: user.email } })
  } catch (error: any) {
    const isEmailFound = error.reason !== 'user_not_found'
    logger.warn(
      { event: 'auth.login.failure', emailFound: isEmailFound, reason: error.reason || 'unknown', ip },
      'User login failed'
    )
    return c.var.res(401, { error: error.message || 'Invalid credentials' })
  }
})

authRoutes.post('/logout', openApi({
  tags: ['Auth'],
  responses: {
    200: z.object({ data: z.object({ message: z.string() }) })
  }
}), async (c) => {
  deleteCookie(c, 'access_token', { path: '/' })
  deleteCookie(c, 'refresh_token', { path: '/api/v1/auth/refresh' })
  
  return c.var.res(200, { data: { message: 'Logged out' } })
})

authRoutes.post('/refresh', openApi({
  tags: ['Auth'],
  responses: {
    200: z.object({ data: z.object({ message: z.string() }) }),
    401: z.object({ error: z.string() })
  }
}), async (c) => {
  const refreshToken = getCookie(c, 'refresh_token')
  if (!refreshToken) {
    return c.var.res(401, { error: 'No refresh token provided' })
  }
  
  try {
    const { accessToken } = await refreshAccessToken(refreshToken)
    
    setCookie(c, 'access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 15 * 60,
      path: '/',
    })
    
    return c.var.res(200, { data: { message: 'Token refreshed successfully' } })
  } catch (error: any) {
    return c.var.res(401, { error: 'Invalid or expired refresh token' })
  }
})
