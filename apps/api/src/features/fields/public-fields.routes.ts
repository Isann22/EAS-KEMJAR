import { Hono } from 'hono'
import { openApi } from '../../lib/openapi.js'
import { z } from 'zod'
import { getFieldStatisticsByProvince, getAllFieldsPublic } from './fields.service.js'
import { fieldResponseSchema } from './fields.schema.js'

export const publicFieldsRoutes = new Hono()

publicFieldsRoutes.get('/', openApi({
  tags: ['Public Fields'],
  request: {
    query: z.object({
      page: z.string().optional().transform(val => val ? parseInt(val) : 1),
      limit: z.string().optional().transform(val => val ? parseInt(val) : 20),
      q: z.string().optional(),
      province: z.string().optional()
    })
  },
  responses: {
    200: z.object({
      data: z.array(fieldResponseSchema.omit({ farmerId: true }).extend({
        farmer: z.object({ name: z.string() })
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
  const { page, limit, q, province } = c.req.valid('query')
  const result = await getAllFieldsPublic(page, limit, q, province)
  return c.var.res(200, result)
})

publicFieldsRoutes.get('/statistics', openApi({
  tags: ['Public Fields'],
  responses: {
    200: z.object({
      data: z.array(z.object({
        province: z.string(),
        totalAreaHectare: z.number(),
        totalFields: z.number()
      }))
    })
  }
}), async (c) => {
  const stats = await getFieldStatisticsByProvince()
  return c.var.res(200, { data: stats })
})
