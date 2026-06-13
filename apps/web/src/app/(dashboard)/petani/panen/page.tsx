import { getAuthSession } from '@/features/auth/api/get-role'
import { getHarvests } from '@/features/harvests/api'
import { getFields } from '@/features/fields/api'
import { HarvestManager } from '@/features/harvests/components/HarvestManager'
import { Sprout } from 'lucide-react'

export const metadata = {
  title: 'Panen Saya | JejakTani',
}

export default async function PanenPage() {
  const session = await getAuthSession()

  try {
    const initHeaders = { Cookie: `access_token=${session!.token}` }
    
    const [harvestsRes, fieldsRes] = await Promise.all([
      getHarvests(initHeaders).catch(() => ({ data: [] as any[] })),
      getFields(initHeaders).catch(() => ({ data: [] as any[] }))
    ])

    return (
      <div className="container mx-auto">
        <HarvestManager 
          initialHarvests={harvestsRes.data} 
          availableFields={fieldsRes.data} 
        />
      </div>
    )
  } catch (error) {
    return (
      <div className="container mx-auto">
        <h1 className="text-2xl font-bold font-outfit text-brand-house mb-4">Panen Saya</h1>
        <div className="rounded-md border border-red-200 bg-red-50 p-6 text-center">
          <Sprout className="h-10 w-10 text-red-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-red-900">Gagal memuat data</h3>
          <p className="text-red-700 mt-1">
            Terjadi kesalahan saat memuat data panen. Silakan muat ulang halaman atau coba lagi nanti.
          </p>
        </div>
      </div>
    )
  }
}
