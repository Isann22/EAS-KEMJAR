import { describe, it, expect, vi, beforeEach } from 'vitest'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { Context } from 'hono'
import * as jwt from '../../lib/jwt.js'

// Mock the jwt module
vi.mock('../../lib/jwt.js', () => ({
  getAccessToken: vi.fn(),
  verifyToken: vi.fn()
}))

describe('Auth Middleware', () => {
  let mockContext: any
  let mockNext: any

  beforeEach(() => {
    vi.resetAllMocks()
    mockContext = {
      req: {
        header: vi.fn().mockReturnValue('127.0.0.1')
      },
      json: vi.fn().mockImplementation((data, status) => ({ data, status })),
      set: vi.fn()
    }
    mockNext = vi.fn()
  })

  it('should return 401 if no token is provided', async () => {
    vi.mocked(jwt.getAccessToken).mockReturnValue(undefined)

    const middleware = authMiddleware()
    const result = await middleware(mockContext as unknown as Context, mockNext)

    expect(result).toEqual({
      data: { error: 'AUTH_TOKEN_MISSING', message: 'Unauthorized' },
      status: 401
    })
    expect(mockNext).not.toHaveBeenCalled()
  })

  it('should call next and set user context if token is valid', async () => {
    vi.mocked(jwt.getAccessToken).mockReturnValue('valid.token.here')
    vi.mocked(jwt.verifyToken).mockReturnValue({
      sub: 'user-1',
      role: 'PETANI',
      iat: 123,
      exp: 456
    })

    const middleware = authMiddleware()
    await middleware(mockContext as unknown as Context, mockNext)

    expect(mockContext.set).toHaveBeenCalledWith('user', expect.objectContaining({
      sub: 'user-1',
      role: 'PETANI'
    }))
    expect(mockNext).toHaveBeenCalled()
  })
})
