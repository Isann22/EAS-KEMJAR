import { Card, CardContent } from '@/components/ui/card'
import { Map, BarChart3, Users } from 'lucide-react'

export function AboutSection() {
  return (
    <section className="py-20 md:py-32 bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-h2 text-brand-green mb-6">Membangun Ekosistem Tani Digital</h2>
            <p className="text-body-ds text-house/80 mb-6 leading-relaxed">
              Selama ini, data hasil pertanian seringkali tersebar dan sulit diakses. JejakTani hadir untuk menghubungkan titik-titik tersebut — dari lahan petani langsung ke layar Anda.
            </p>
            <p className="text-body-ds text-house/80 mb-8 leading-relaxed">
              Dengan data yang terbuka, pemerintah dapat mengambil kebijakan yang lebih akurat, peneliti mendapatkan bahan kajian yang valid, dan masyarakat tahu darimana pangan mereka berasal.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="card-surface border-none p-2 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="h-10 w-10 rounded-full bg-brand-light flex items-center justify-center text-brand">
                  <Map className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-house">Pemetaan Lahan</h3>
                <p className="text-sm text-soft leading-relaxed">
                  Pencatatan distribusi dan luas lahan yang dikelola petani di seluruh provinsi.
                </p>
              </CardContent>
            </Card>

            <Card className="card-surface border-none p-2 shadow-sm hover:shadow-md transition-shadow sm:translate-y-8">
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="h-10 w-10 rounded-full bg-brand-light flex items-center justify-center text-brand">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-house">Statistik Panen</h3>
                <p className="text-sm text-soft leading-relaxed">
                  Data komoditas teratas yang dihasilkan setiap daerah, transparan dan real-time.
                </p>
              </CardContent>
            </Card>

            <Card className="card-surface border-none p-2 shadow-sm hover:shadow-md transition-shadow sm:-translate-y-4">
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="h-10 w-10 rounded-full bg-brand-light flex items-center justify-center text-brand">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-house">Komunitas Petani</h3>
                <p className="text-sm text-soft leading-relaxed">
                  Wadah petani modern mendigitalisasi aset mereka dan tergabung dalam jaringan nasional.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
