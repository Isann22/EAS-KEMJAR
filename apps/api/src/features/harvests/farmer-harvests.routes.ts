import { Hono } from 'hono'
import { openApi } from '../../lib/openapi.js'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { z } from 'zod'
import { createHarvestSchema, updateHarvestSchema, harvestResponseSchema } from './harvests.schema.js'
import { 
  createHarvest, 
  getHarvestsByFarmerId, 
  getHarvestByIdAndFarmerId, 
  updateHarvest, 
  deleteHarvest 
} from './harvests.service.js'

export const farmerHarvestsRoutes = new Hono<{ Variables: { user: any, res: any } }>()

farmerHarvestsRoutes.post('/', authMiddleware('client'), openApi({
  tags: ['Farmer Harvests'],
  request: {
    json: createHarvestSchema
  },
  responses: {
    201: z.object({
      data: z.object({ id: z.string() })
    }),
    403: z.object({ error: z.string() }),
    404: z.object({ error: z.string() })
  }
}), async (c) => {
  const user = c.var.user
  const body = c.req.valid('json')
  
  try {
    const harvest = await createHarvest(user.sub, body)
    return c.var.res(201, { id: harvest.id })
  } catch (error: any) {
    if (error.reason === 'field_not_found') {
      return c.var.res(404, { error: 'Lahan tidak ditemukan' })
    }
    if (error.reason === 'forbidden') {
      return c.var.res(403, { error: 'Anda tidak memiliki akses ke lahan ini' })
    }
    throw error
  }
})

farmerHarvestsRoutes.get('/', authMiddleware('client'), openApi({
  tags: ['Farmer Harvests'],
  request: {
    query: z.object({
      page: z.string().optional().transform(val => val ? parseInt(val) : 1),
      limit: z.string().optional().transform(val => val ? parseInt(val) : 20)
    })
  },
  responses: {
    200: z.object({
      data: z.array(harvestResponseSchema.extend({
        field: z.object({ name: z.string() })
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
  const user = c.var.user
  const { page, limit } = c.req.valid('query')
  
  const result = await getHarvestsByFarmerId(user.sub, page, limit)
  
  return c.var.res(200, result)
})

farmerHarvestsRoutes.get('/:id', authMiddleware('client'), openApi({
  tags: ['Farmer Harvests'],
  request: {
    param: z.object({
      id: z.string().uuid()
    })
  },
  responses: {
    200: z.object({
      data: harvestResponseSchema.extend({
        field: z.object({ name: z.string() })
      })
    }),
    404: z.object({ error: z.string() })
  }
}), async (c) => {
  const user = c.var.user
  const { id } = c.req.valid('param')
  
  try {
    const harvest = await getHarvestByIdAndFarmerId(id, user.sub)
    return c.var.res(200, harvest)
  } catch (error: any) {
    if (error.reason === 'harvest_not_found') {
      return c.var.res(404, { error: 'Catatan panen tidak ditemukan' })
    }
    throw error
  }
})

farmerHarvestsRoutes.put('/:id', authMiddleware('client'), openApi({
  tags: ['Farmer Harvests'],
  request: {
    param: z.object({
      id: z.string().uuid()
    }),
    json: updateHarvestSchema
  },
  responses: {
    200: z.object({
      data: z.object({ id: z.string() })
    }),
    404: z.object({ error: z.string() })
  }
}), async (c) => {
  const user = c.var.user
  const { id } = c.req.valid('param')
  const body = c.req.valid('json')
  
  try {
    const harvest = await updateHarvest(id, user.sub, body)
    return c.var.res(200, { id: harvest.id })
  } catch (error: any) {
    if (error.reason === 'harvest_not_found') {
      return c.var.res(404, { error: 'Catatan panen tidak ditemukan' })
    }
    throw error
  }
})

farmerHarvestsRoutes.delete('/:id', authMiddleware('client'), openApi({
  tags: ['Farmer Harvests'],
  request: {
    param: z.object({
      id: z.string().uuid()
    })
  },
  responses: {
    204: { description: 'Deleted successfully' },
    404: z.object({ error: z.string() })
  }
}), async (c) => {
  const user = c.var.user
  const { id } = c.req.valid('param')
  
  try {
    await deleteHarvest(id, user.sub)
    return c.body(null, 204)
  } catch (error: any) {
    if (error.reason === 'harvest_not_found') {
      return c.var.res(404, { error: 'Catatan panen tidak ditemukan' })
    }
    throw error
  }
})
