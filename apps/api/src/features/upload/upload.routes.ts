import { Hono } from 'hono'
import { authMiddleware } from '../../middleware/auth.middleware.js'
import { uploadFile } from '../../lib/s3-client.js'

export const uploadRoutes = new Hono<{ Variables: { user: any; res: any } }>()

// Upload endpoint
uploadRoutes.post('/', async (c) => {
  try {
    const body = await c.req.parseBody()
    const file = body['file']

    if (!file || typeof file === 'string') {
      return c.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'File is required and must be a valid file',
          },
        },
        400,
      )
    }

    const fileObj = file as File

    // Validate size (5MB = 5 * 1024 * 1024)
    if (fileObj.size > 5 * 1024 * 1024) {
      return c.json(
        {
          error: {
            code: 'PAYLOAD_TOO_LARGE',
            message: 'File size exceeds 5MB limit',
          },
        },
        413,
      )
    }

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(fileObj.type)) {
      return c.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Only JPEG, PNG, and WebP images are allowed',
          },
        },
        400,
      )
    }

    const arrayBuffer = await fileObj.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const extension = fileObj.name.split('.').pop() || 'jpg'
    const fileName = `${crypto.randomUUID()}.${extension}`

    const objectKey = await uploadFile(buffer, fileName, fileObj.type)
    const url = new URL(
      `/media/${encodeURIComponent(objectKey)}`,
      c.req.url,
    ).toString()

    if (c.var.res) {
      return c.var.res(200, { data: { url } })
    }
    return c.json({ data: { url } }, 200)
  } catch (error) {
    console.error('Upload error:', error)
    return c.json(
      {
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to upload file',
        },
      },
      500,
    )
  }
})
