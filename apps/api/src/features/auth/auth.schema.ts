import { z } from 'zod'

export const loginRequestSchema = z.object({
  email: z.email('Format email tidak valid')
    .max(50)
    .meta({ example: 'email@jejaktani.id' }),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .max(50)
    .regex(/[A-Z]/, 'Password harus mengandung setidaknya satu huruf besar')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password harus mengandung setidaknya satu simbol')
    .meta({ example: 'Pass123!' }),
})

export const userResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email().max(50).meta({ example: 'email@jejaktani.id' }),
  role: z.enum(['ADMIN', 'PETANI']),
  status: z.enum(['ACTIVE', 'INACTIVE']),
  createdAt: z.date().or(z.string()),
  updatedAt: z.date().or(z.string()),
})

export const registerRequestSchema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter').max(100),
  email: z.email('Format email tidak valid').max(50).meta({ example: 'petani@jejaktani.id' }),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .max(50, 'Password maksimal 50 karakter')
    .regex(/[A-Z]/, 'Password harus mengandung setidaknya satu huruf besar')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password harus mengandung setidaknya satu simbol')
    .meta({ example: 'Pass123!' }),
})

export type AuthUser = z.infer<typeof userResponseSchema>
export type LoginRequest = z.infer<typeof loginRequestSchema>
export type RegisterRequest = z.infer<typeof registerRequestSchema>
