import { getAuthSession } from '@/features/auth/api/get-role'
import { getAdminHarvests } from '@/features/admin/api'
import { AdminHarvestList } from '@/features/admin/components/AdminHarvestList'
import { Sprout } from 'lucide-react'

export const metadata = {
  title: 'Data Seluruh Panen | JejakTani',
}

export default async function AdminPanenPage() {
  const session = await getAuthSession()

  try {
    const res = await getAdminHarvests(1, 100, {
      headers: { Cookie: `access_token=${session!.token}` }
    })

    return (
      <div className="space-y-4 container mx-auto">
        <h1 className="text-2xl font-bold font-outfit text-brand-house mb-4">Data Seluruh Panen</h1>
        <AdminHarvestList harvests={res.data} />
      </div>
    )
  } catch (error) {
    return (
      <div className="container mx-auto space-y-4">
        <h1 className="text-2xl font-bold font-outfit text-brand-house mb-4">Data Seluruh Panen</h1>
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
