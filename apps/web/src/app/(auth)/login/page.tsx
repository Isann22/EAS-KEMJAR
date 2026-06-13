import { Metadata } from 'next'
import Link from 'next/link'
import { LoginForm } from '@/features/auth/components/LoginForm'

export const metadata: Metadata = {
  title: 'Masuk | JejakTani',
  description: 'Masuk ke akun JejakTani Anda untuk mengelola lahan dan panen.',
}

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      <LoginForm />
      
      <p className="text-sm text-soft text-center font-medium">
        Belum punya akun?{' '}
        <Link 
          href="/daftar" 
          className="text-brand-house hover:text-brand-light transition-colors font-semibold"
        >
          Daftar sekarang
        </Link>
      </p>
    </div>
  )
}
