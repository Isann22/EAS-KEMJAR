import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Format email tidak valid').max(50, 'Email maksimal 50 karakter'),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .max(50, 'Password maksimal 50 karakter')
    .regex(/[A-Z]/, 'Password harus mengandung setidaknya satu huruf besar')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password harus mengandung setidaknya satu simbol'),
})

export type LoginRequest = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter').max(100, 'Nama maksimal 100 karakter'),
  email: z.string().email('Format email tidak valid').max(50, 'Email maksimal 50 karakter'),
  password: z.string()
    .min(8, 'Password minimal 8 karakter')
    .max(50, 'Password maksimal 50 karakter')
    .regex(/[A-Z]/, 'Password harus mengandung setidaknya satu huruf besar')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password harus mengandung setidaknya satu simbol'),
})

export type RegisterRequest = z.infer<typeof registerSchema>

export type AuthResponse = {
  email: string
}
