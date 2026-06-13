import bcrypt from 'bcrypt'
import prisma from '../../lib/db.js'
import { signAccessToken, signRefreshToken, verifyToken } from '../../lib/jwt.js'
import type { LoginRequest, AuthUser, RegisterRequest } from './auth.schema.js'

export const registerUser = async ({ name, email, password }: RegisterRequest) => {
  const existingUser = await prisma.user.findUnique({ where: { email } })
  if (existingUser) {
    throw { reason: 'email_taken', message: 'Email already registered' }
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: 'PETANI',
      status: 'ACTIVE'
    }
  })

  return { email: user.email }
}

export const loginUser = async ({ email, password }: LoginRequest) => {
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) {
    throw { reason: 'user_not_found', message: 'Invalid credentials' }
  }

  const isValidPassword = await bcrypt.compare(password, user.password)
  if (!isValidPassword) {
    throw { reason: 'invalid_password', message: 'Invalid credentials' }
  }

  if (user.status !== 'ACTIVE') {
    throw new Error('User is inactive')
  }

  const payload = {
    sub: user.id,
    role: user.role,
  }

  const accessToken = signAccessToken(payload)
  const refreshToken = signRefreshToken(payload)

  const userData: AuthUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }

  return {
    user: userData,
    accessToken,
    refreshToken,
  }
}

export const refreshAccessToken = async (refreshToken: string) => {
  // Verifikasi refresh token, akan throw error jika tidak valid
  const payload = verifyToken(refreshToken, true)

  const newAccessToken = signAccessToken({
    sub: payload.sub,
    role: payload.role,
  })

  return {
    accessToken: newAccessToken
  }
}
