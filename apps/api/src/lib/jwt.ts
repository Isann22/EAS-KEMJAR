import jwt from 'jsonwebtoken'
import { Context } from 'hono'
import { getCookie } from 'hono/cookie'

export type JwtPayload = {
  sub: string
  role: 'ADMIN' | 'PETANI'
  iat?: number
  exp?: number
}

const getJwtSecret = () => process.env.JWT_SECRET || 'dev_secret_key'
const getJwtRefreshSecret = () => process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_key'

export const signAccessToken = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string => {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as any,
  })
}

export const signRefreshToken = (payload: Omit<JwtPayload, 'iat' | 'exp'>): string => {
  return jwt.sign(payload, getJwtRefreshSecret(), {
    expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as any,
  })
}

export const verifyToken = (token: string, isRefresh = false): JwtPayload => {
  const secret = isRefresh ? getJwtRefreshSecret() : getJwtSecret()
  return jwt.verify(token, secret) as JwtPayload
}

export const getAccessToken = (c: Context): string | undefined => {
  // First try to get from Authorization header
  const authHeader = c.req.header('Authorization')
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7)
  }
  
  // Fallback to cookie
  return getCookie(c, 'access_token')
}
