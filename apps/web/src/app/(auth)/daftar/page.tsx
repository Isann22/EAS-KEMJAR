import { Metadata } from 'next'
import Link from 'next/link'
import { RegisterForm } from '@/features/auth/components/RegisterForm'

export const metadata: Metadata = {
  title: 'Daftar | JejakTani',
  description: 'Daftar akun JejakTani untuk mencatat dan memantau lahan pertanian Anda secara efisien.',
}

export default function RegisterPage() {
  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      <RegisterForm />
      
      <p className="text-sm text-soft text-center font-medium">
        Sudah punya akun?{' '}
        <Link 
          href="/login" 
          className="text-brand-house hover:text-brand-light transition-colors font-semibold"
        >
          Masuk di sini
        </Link>
      </p>
    </div>
  )
}
