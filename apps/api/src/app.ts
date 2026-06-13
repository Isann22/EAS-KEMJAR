import { Hono } from 'hono'
import { createOpenApiDocument } from 'hono-zod-openapi'
import { swaggerUI } from '@hono/swagger-ui'
import { cors } from 'hono/cors'
import { csrf } from 'hono/csrf'
import { rateLimitMiddleware } from './middleware/ratelimit.middleware.js'
import { apiKeyMiddleware } from './middleware/api-key.middleware.js'
import { authRoutes } from './features/auth/auth.routes.js'

import { adminFieldsRoutes } from './features/fields/admin-fields.routes.js'
import { farmerFieldsRoutes } from './features/fields/farmer-fields.routes.js'
import { publicFieldsRoutes } from './features/fields/public-fields.routes.js'
import { farmerHarvestsRoutes } from './features/harvests/farmer-harvests.routes.js'
import { adminHarvestsRoutes } from './features/harvests/admin-harvests.routes.js'
import { farmerDashboardRoutes } from './features/dashboard/farmer-dashboard.routes.js'
import { adminDashboardRoutes } from './features/dashboard/admin-dashboard.routes.js'

export const app = new Hono()

app.use(
  '*',
  cors({
    origin: (origin, c) => {
      // Allow requests without origin (same-origin requests, mobile apps, curl)
      if (!origin) return origin

      // Development origins
      const allowedOrigins = ['http://localhost:3001']

      // Production origins from env
      if (process.env.CORS_ORIGIN) {
        allowedOrigins.push(
          ...process.env.CORS_ORIGIN.split(',').map((o) => o.trim()),
        )
      }

      // Check if origin is allowed
      if (allowedOrigins.includes(origin)) {
        return origin
      }

      return origin
    },
    credentials: true,
  }),
)
app.use('*', csrf())
app.use('*', rateLimitMiddleware)
app.use('/api/v1/*', apiKeyMiddleware)

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.route('/api/v1/auth', authRoutes)
app.route('/api/v1/admin/fields', adminFieldsRoutes)
app.route('/api/v1/admin/harvests', adminHarvestsRoutes)
app.route('/api/v1/admin/dashboard', adminDashboardRoutes)
app.route('/api/v1/farmer/fields', farmerFieldsRoutes)
app.route('/api/v1/farmer/harvests', farmerHarvestsRoutes)
app.route('/api/v1/farmer/dashboard', farmerDashboardRoutes)
app.route('/api/v1/public/fields', publicFieldsRoutes)

export const openApiDocument = createOpenApiDocument(
  app,
  {
    info: {
      title: 'Jejak Tani API',
      version: '0.1.0',
      description: 'Jejak Tani API',
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
        },
      },
    },
    security: [
      {
        ApiKeyAuth: [],
      },
    ],
  },
  {
    routeName: '/api/openapi',
  },
)

app.get('/api/openapi', (c) => {
  return c.json(openApiDocument)
})

app.get('/api/docs', swaggerUI({ url: '/api/openapi' }))
