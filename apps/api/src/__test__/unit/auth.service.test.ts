import { describe, it, expect } from 'vitest'
import { registerUser, loginUser } from '../../features/auth/auth.service.js'
import prisma from '../../lib/db.js'

describe('Auth Service (Real DB)', () => {
  describe('registerUser', () => {
    it('should create a user and return email if email is unique', async () => {
      const result = await registerUser({ name: 'Test', email: 'test@jejaktani.id', password: 'password123' })
      
      expect(result).toEqual({ email: 'test@jejaktani.id' })
      const user = await prisma.user.findUnique({ where: { email: 'test@jejaktani.id' } })
      expect(user).not.toBeNull()
      expect(user?.name).toBe('Test')
    })

    it('should throw email_taken if email already exists', async () => {
      await registerUser({ name: 'Test 2', email: 'test2@jejaktani.id', password: 'password123' })

      await expect(registerUser({ name: 'Test 2', email: 'test2@jejaktani.id', password: 'password123' }))
        .rejects.toEqual({ reason: 'email_taken', message: 'Email already registered' })
    })
  })

  describe('loginUser', () => {
    it('should throw user_not_found if user does not exist', async () => {
      await expect(loginUser({ email: 'notfound@jejaktani.id', password: 'password123' }))
        .rejects.toEqual({ reason: 'user_not_found', message: 'Invalid credentials' })
    })

    it('should throw invalid_password if password mismatch', async () => {
      await registerUser({ name: 'Test 3', email: 'test3@jejaktani.id', password: 'password123' })

      await expect(loginUser({ email: 'test3@jejaktani.id', password: 'wrongpassword' }))
        .rejects.toEqual({ reason: 'invalid_password', message: 'Invalid credentials' })
    })

    it('should return tokens and user data if valid', async () => {
      await registerUser({ name: 'Test 4', email: 'test4@jejaktani.id', password: 'password123' })
      const result = await loginUser({ email: 'test4@jejaktani.id', password: 'password123' })

      expect(result.accessToken).toBeDefined()
      expect(result.refreshToken).toBeDefined()
      expect(result.user.email).toBe('test4@jejaktani.id')
    })
  })
})
