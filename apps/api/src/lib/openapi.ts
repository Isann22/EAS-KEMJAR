import { createOpenApiMiddleware } from 'hono-zod-openapi'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'

const customZodValidator = (target: any, schema: any) =>
  zValidator(target, schema, (result, c) => {
    if (!result.success) {
      const error = result.error as z.ZodError
      return c.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request payload',
            details: z.treeifyError(error),
          },
        },
        422
      )
    }
  })

export const openApi = createOpenApiMiddleware(customZodValidator)
