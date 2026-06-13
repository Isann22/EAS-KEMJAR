import { createMiddleware } from 'hono/factory'
import { env } from '../config/env.js'

export const apiKeyMiddleware = createMiddleware(async (c, next) => {
  if (process.env.NODE_ENV === 'test' && process.env.REQUIRE_API_KEY_IN_TEST !== 'true') {
    return next()
  }

  const apiKey = c.req.header('x-api-key')

  // Using optional chaining or defaulting as env might fall back to process.env if validation passes
  const validApiKey = env.API_KEY || process.env.API_KEY

  if (!apiKey || apiKey !== validApiKey) {
    return c.json(
      {
        error: {
          code: 'UNAUTHORIZED_CLIENT',
          message: 'Missing or invalid API key',
          details: [],
        },
      },
      401,
    )
  }

  await next()
})
