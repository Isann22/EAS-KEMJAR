import { Hono } from 'hono'
import { openApi } from '../../lib/openapi.js'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { z } from 'zod'
import { 
  createField, 
  getFieldsByFarmerId, 
  getFieldByIdAndFarmerId, 
  updateField, 
  deleteField 
} from './fields.service.js'
import { 
  createFieldSchema, 
  updateFieldSchema, 
  fieldResponseSchema 
} from './fields.schema.js'

export const farmerFieldsRoutes = new Hono<{ Variables: { user: any, res: any } }>()

farmerFieldsRoutes.post('/', authMiddleware('client'), openApi({
  tags: ['Farmer Fields'],
  request: {
    json: createFieldSchema
  },
  responses: {
    201: z.object({ data: fieldResponseSchema })
  }
}), async (c) => {
  const body = c.req.valid('json')
  const user = c.var.user
  
  const field = await createField(user.sub, body)
  return c.var.res(201, { data: field })
})

farmerFieldsRoutes.get('/', authMiddleware('client'), openApi({
  tags: ['Farmer Fields'],
  responses: {
    200: z.object({ data: z.array(fieldResponseSchema) })
  }
}), async (c) => {
  const user = c.var.user
  const fields = await getFieldsByFarmerId(user.sub)
  return c.var.res(200, { data: fields })
})

farmerFieldsRoutes.get('/:id', authMiddleware('client'), openApi({
  tags: ['Farmer Fields'],
  request: {
    param: z.object({ id: z.string().uuid() })
  },
  responses: {
    200: z.object({ data: fieldResponseSchema }),
    404: z.object({ error: z.string() }) // simplified for swagger
  }
}), async (c) => {
  const { id } = c.req.valid('param')
  const user = c.var.user
  
  try {
    const field = await getFieldByIdAndFarmerId(id, user.sub)
    return c.var.res(200, { data: field })
  } catch (error: any) {
    if (error.reason === 'field_not_found') {
      return c.var.res(404, { error: 'Field not found' })
    }
    throw error
  }
})

farmerFieldsRoutes.put('/:id', authMiddleware('client'), openApi({
  tags: ['Farmer Fields'],
  request: {
    param: z.object({ id: z.string().uuid() }),
    json: updateFieldSchema
  },
  responses: {
    200: z.object({ data: fieldResponseSchema }),
    404: z.object({ error: z.string() })
  }
}), async (c) => {
  const { id } = c.req.valid('param')
  const body = c.req.valid('json')
  const user = c.var.user
  
  try {
    const field = await updateField(id, user.sub, body)
    return c.var.res(200, { data: field })
  } catch (error: any) {
    if (error.reason === 'field_not_found') {
      return c.var.res(404, { error: 'Field not found' })
    }
    throw error
  }
})

farmerFieldsRoutes.delete('/:id', authMiddleware('client'), openApi({
  tags: ['Farmer Fields'],
  request: {
    param: z.object({ id: z.string().uuid() })
  },
  responses: {
    204: { description: 'Deleted successfully' },
    404: z.object({ error: z.string() })
  }
}), async (c) => {
  const { id } = c.req.valid('param')
  const user = c.var.user
  
  try {
    await deleteField(id, user.sub)
    return c.body(null, 204)
  } catch (error: any) {
    if (error.reason === 'field_not_found') {
      return c.var.res(404, { error: 'Field not found' })
    }
    throw error
  }
})
