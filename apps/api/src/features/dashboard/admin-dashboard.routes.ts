import { Hono } from 'hono'
import { openApi } from '../../lib/openapi.js'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { adminDashboardResponseSchema } from './dashboard.schema.js'
import { getAdminDashboardMetrics } from './dashboard.service.js'
import { z } from 'zod'

export const adminDashboardRoutes = new Hono<{ Variables: { user: any, res: any } }>()

adminDashboardRoutes.get('/', authMiddleware('admin'), openApi({
  tags: ['Admin Dashboard'],
  responses: {
    200: z.object({
      data: adminDashboardResponseSchema
    })
  }
}), async (c) => {
  const data = await getAdminDashboardMetrics()
  return c.var.res(200, { data })
})
