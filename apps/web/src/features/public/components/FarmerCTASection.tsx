import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function FarmerCTASection() {
  return (
    <section className="feature-band">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
          <h2 className="text-h2 text-white mb-4">Mari Bangun Data Pertanian Bersama</h2>
          <p className="text-body-ds text-white/80 mb-10 leading-relaxed max-w-xl">
            Data Anda penting untuk Indonesia. Daftarkan lahan dan hasil panen Anda agar informasi 
            ketersediaan pangan nasional semakin akurat. Mulai langkah transparansi Anda hari ini.
          </p>
          
          <div className="flex flex-col items-center gap-6">
            <Button 
              asChild 
              className="btn-pill bg-white text-brand-green hover:bg-white/90 border-transparent text-body-ds px-8 py-6"
            >
              <Link href="/daftar">Daftarkan Lahan Saya</Link>
            </Button>
            
            <Link 
              href="/login" 
              className="text-sm text-white/70 hover:text-white transition-colors underline underline-offset-4"
            >
              Sudah punya akun? Masuk di sini
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
