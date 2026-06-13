import { GetObjectCommand, S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import { env } from '../config/env.js'

let s3Client: S3Client | null = null

function getS3Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: 'auto',
      endpoint: env.R2_ENDPOINT,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID as string,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY as string,
      },
    })
  }
  return s3Client
}

/**
 * Uploads a file buffer to Cloudflare R2 / S3
 * @param fileBuffer The file content as a Buffer
 * @param fileName The unique file name (e.g., UUID + extension)
 * @param mimeType The file's MIME type
 * @returns The public URL of the uploaded file
 */
export async function uploadFile(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> {
  const client = getS3Client()

  const command = new PutObjectCommand({
    Bucket: env.R2_BUCKET_NAME as string,
    Key: fileName,
    Body: fileBuffer,
    ContentType: mimeType,
  })

  await client.send(command)

  return fileName
}

export async function getFile(fileName: string) {
  const client = getS3Client()

  return client.send(new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME as string,
    Key: fileName,
  }))
}
