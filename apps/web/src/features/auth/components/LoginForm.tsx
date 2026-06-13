'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, LoginRequest } from '../types'
import { login } from '../api/auth'
import { ApiClientError } from '@/lib/api-client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { FloatingInput } from '@/components/ui/floating-input'
import { AlertCircle, Loader2 } from 'lucide-react'

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginRequest) => {
    try {
      setError(null)
      await login(data)
      router.refresh()
    } catch (err: any) {
      if (err instanceof ApiClientError) {
        if (err.status === 401) {
          setError('Email atau password yang Anda masukkan salah.')
        } else {
          setError(err.message || 'Terjadi kesalahan pada server. Silakan coba lagi.')
        }
      } else {
        setError('Koneksi terputus. Pastikan Anda terhubung ke internet.')
      }
    }
  }

  return (
    <Card className="w-full border-none shadow-xl bg-white/80 backdrop-blur-md">
      <CardHeader className="space-y-2 pb-6 text-center">
        <CardTitle className="text-2xl font-bold font-outfit text-brand-house">Masuk ke JejakTani</CardTitle>
        <CardDescription className="text-soft">
          Masukkan detail akun Anda untuk mengelola lahan.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {error && (
            <Alert variant="destructive" className="bg-red-50 text-red-600 border-red-200">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1">
            <FloatingInput
              id="email"
              type="email"
              label="Email"
              autoComplete="email"
              {...register('email')}
            />
            {errors.email && (
              <p className="text-xs text-red-500 px-1">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1">
            <FloatingInput
              id="password"
              type="password"
              label="Password"
              autoComplete="current-password"
              {...register('password')}
            />
            {errors.password && (
              <p className="text-xs text-red-500 px-1">{errors.password.message}</p>
            )}
          </div>

          <Button 
            type="submit" 
            className="w-full btn-pill bg-brand-house hover:bg-brand-house/90 text-white font-medium"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Masuk...
              </>
            ) : (
              'Masuk'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
