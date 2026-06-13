import { Hono } from 'hono'
import { openApi } from '../../lib/openapi.js'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { z } from 'zod'
import { getAllFieldsForAdmin } from './fields.service.js'
import { fieldResponseSchema } from './fields.schema.js'

export const adminFieldsRoutes = new Hono()

adminFieldsRoutes.get('/', authMiddleware('admin'), openApi({
  tags: ['Admin Fields'],
  request: {
    query: z.object({
      page: z.string().optional().transform(val => val ? parseInt(val) : 1),
      limit: z.string().optional().transform(val => val ? parseInt(val) : 20),
    })
  },
  responses: {
    200: z.object({
      data: z.array(fieldResponseSchema.extend({
        farmer: z.object({ name: z.string(), email: z.string() })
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
  const { page, limit } = c.req.valid('query')
  const result = await getAllFieldsForAdmin(page, limit)
  return c.var.res(200, result)
})
