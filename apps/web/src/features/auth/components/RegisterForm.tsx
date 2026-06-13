'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, RegisterRequest } from '../types'
import { register as registerApi } from '../api/auth'
import { ApiClientError } from '@/lib/api-client'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { FloatingInput } from '@/components/ui/floating-input'
import { AlertCircle, Loader2, CheckCircle2 } from 'lucide-react'

export function RegisterForm() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterRequest>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: RegisterRequest) => {
    try {
      setError(null)
      await registerApi(data)
      setSuccess(true)
      // Redirect to login after a short delay so they can see the success message
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } catch (err: any) {
      if (err instanceof ApiClientError) {
        if (err.code === 'EMAIL_TAKEN' || err.status === 409) {
          setError('Email sudah terdaftar. Silakan gunakan email lain atau masuk.')
        } else {
          setError(err.message || 'Terjadi kesalahan pada server. Silakan coba lagi.')
        }
      } else {
        setError('Koneksi terputus. Pastikan Anda terhubung ke internet.')
      }
    }
  }

  if (success) {
    return (
      <Card className="w-full border-none shadow-xl bg-white/80 backdrop-blur-md">
        <CardContent className="pt-10 pb-10 text-center space-y-4">
          <div className="flex justify-center">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold font-outfit text-brand-house">Pendaftaran Berhasil!</h2>
          <p className="text-soft">Akun Anda telah berhasil dibuat. Mengalihkan ke halaman masuk...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full border-none shadow-xl bg-white/80 backdrop-blur-md">
      <CardHeader className="space-y-2 pb-6 text-center">
        <CardTitle className="text-2xl font-bold font-outfit text-brand-house">Daftar Akun Baru</CardTitle>
        <CardDescription className="text-soft">
          Bergabung dengan JejakTani untuk mencatat dan memantau lahan pertanian Anda.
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
              id="name"
              type="text"
              label="Nama Lengkap"
              autoComplete="name"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-xs text-red-500 px-1">{errors.name.message}</p>
            )}
          </div>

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
              label="Password (min. 8 karakter)"
              autoComplete="new-password"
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
                Mendaftar...
              </>
            ) : (
              'Daftar'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
