import { FieldStatistics } from '@/features/public/api'
import { StatCard } from './StatCard'
import { ProvinceFilter } from './ProvinceFilter'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertCircle } from 'lucide-react'

type StatisticsSectionProps = {
  statistics: FieldStatistics | null
  activeProvince?: string
  availableProvinces: string[]
  commodities: string[]
  isRateLimited?: boolean
}

export function StatisticsSection({
  statistics,
  activeProvince,
  availableProvinces,
  commodities,
  isRateLimited,
}: StatisticsSectionProps) {
  return (
    <section className="py-12 md:py-16 bg-ceramic">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="text-h2 text-house mb-2">Statistik Pertanian</h2>
            <p className="text-soft max-w-2xl">
              Data agregasi dari lahan yang terdaftar di platform JejakTani. 
              Gunakan filter untuk melihat data spesifik per provinsi.
            </p>
          </div>
          <ProvinceFilter
            activeProvince={activeProvince}
            availableProvinces={availableProvinces}
          />
        </div>

        {isRateLimited ? (
          <Alert variant="destructive" className="bg-red-50 text-red-900 border-red-200">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Batas Permintaan Tercapai</AlertTitle>
            <AlertDescription>
              Anda telah mengakses data terlalu cepat. Silakan tunggu beberapa saat lalu muat ulang halaman ini.
            </AlertDescription>
          </Alert>
        ) : !statistics ? (
          <div className="text-center py-16 bg-white rounded-lg shadow-sm">
            <p className="text-soft">Data tidak tersedia saat ini.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              label="Total Lahan Terdaftar"
              value={statistics.totalFields.toLocaleString('id-ID')}
            />
            <StatCard
              label="Total Luas Area"
              value={statistics.totalArea.toLocaleString('id-ID')}
              unit={statistics.areaUnit}
            />
            <div className="card-surface border-none p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-medium text-soft uppercase tracking-looser mb-4">
                  Komoditas Utama
                </h3>
                <div className="flex flex-wrap gap-2">
                  {commodities.length > 0 ? (
                    commodities.map((com) => (
                      <Badge key={com} variant="secondary" className="bg-canvas text-brand-house font-medium hover:bg-canvas">
                        {com}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-soft text-sm">Belum ada komoditas tercatat</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

