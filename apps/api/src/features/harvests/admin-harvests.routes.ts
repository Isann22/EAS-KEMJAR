import { Hono } from 'hono'
import { openApi } from '../../lib/openapi.js'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { z } from 'zod'
import { harvestResponseSchema } from './harvests.schema.js'
import { getAllHarvestsForAdmin } from './harvests.service.js'

export const adminHarvestsRoutes = new Hono<{ Variables: { user: any, res: any } }>()

adminHarvestsRoutes.get('/', authMiddleware('admin'), openApi({
  tags: ['Admin Harvests'],
  request: {
    query: z.object({
      page: z.string().optional().transform(val => val ? parseInt(val) : 1),
      limit: z.string().optional().transform(val => val ? parseInt(val) : 20),
      fieldId: z.string().uuid().optional()
    })
  },
  responses: {
    200: z.object({
      data: z.array(harvestResponseSchema.extend({
        field: z.object({
          name: z.string(),
          farmer: z.object({
            id: z.string(),
            name: z.string(),
            email: z.string()
          })
        })
      })),
      meta: z.object({
        page: z.number(),
        limit: z.number(),
        total: z.number(),
        totalPages: z.number()
      })
    })
  }
}), async (c) => {
  const { page, limit, fieldId } = c.req.valid('query')
  
  const result = await getAllHarvestsForAdmin(page, limit, fieldId)
  
  return c.var.res(200, result)
})
