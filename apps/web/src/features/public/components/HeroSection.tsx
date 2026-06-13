import { Badge } from '@/components/ui/badge'

export function HeroSection() {
  return (
    <section className="bg-canvas py-16 md:py-24 relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="max-w-3xl">
          <Badge variant="outline" className="mb-6 border-brand-green/30 text-brand bg-brand-green/5 text-sm py-1">
            Data Pertanian Terbuka
          </Badge>
          <h1 className="text-hero-lg font-heading text-brand font-semibold leading-[1.1] tracking-tight mb-6">
            Transparansi Data Pertanian Indonesia
          </h1>
          <p className="text-large text-house/80 max-w-2xl leading-relaxed">
            Platform pencatatan terbuka yang memberdayakan petani, membantu pemerintah mengambil kebijakan, dan memudahkan masyarakat melihat potensi hasil tani nusantara dari sumber aslinya.
          </p>
        </div>
      </div>
      
      {/* Decorative abstract elements */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-brand-light/40 blur-3xl" />
      <div className="absolute bottom-0 left-1/2 ml-32 -mb-24 w-64 h-64 rounded-full bg-gold-light/20 blur-2xl" />
    </section>
  )
}
