import * as dotenv from 'dotenv';
dotenv.config();
import { z } from 'zod'

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().optional().default('3000'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
  JWT_REFRESH_SECRET: z.string().min(1, 'JWT_REFRESH_SECRET is required'),
  JWT_ACCESS_EXPIRES_IN: z.string().optional().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().optional().default('7d'),
  API_URL: z.string().optional(),
  CORS_ORIGIN: z.string().optional(),
  API_KEY: z.string().min(1, 'API_KEY is required'),
})

export function validateEnv() {
  const parsed = envSchema.safeParse(process.env)

  if (!parsed.success) {
    // 2. SELALU throw error/exit jika env tidak valid
    // Lebih baik aplikasi gagal menyala daripada menyala tapi error di tengah jalan
    console.error('❌ Invalid environment variables:', parsed.error.format())
    process.exit(1)
  }

  // 3. Hanya kembalikan parsed.data, sehingga tipe TypeScript & nilai default aman
  return parsed.data 
}

// Call validateEnv to run validation immediately if imported
export const env = validateEnv()
