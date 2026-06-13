import { Hono } from 'hono'
import { openApi } from '../../lib/openapi.js'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { farmerDashboardResponseSchema } from './dashboard.schema.js'
import { getFarmerDashboardMetrics } from './dashboard.service.js'
import { z } from 'zod'

export const farmerDashboardRoutes = new Hono<{ Variables: { user: any, res: any } }>()

farmerDashboardRoutes.get('/', authMiddleware('client'), openApi({
  tags: ['Farmer Dashboard'],
  responses: {
    200: z.object({
      data: farmerDashboardResponseSchema
    })
  }
}), async (c) => {
  const user = c.var.user
  const data = await getFarmerDashboardMetrics(user.sub)
  return c.var.res(200, { data })
})
