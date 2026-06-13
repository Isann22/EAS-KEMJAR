import { getDashboardOverview } from '@/features/dashboard/api/get-dashboard'
import { OverviewCard } from '@/features/dashboard/components/OverviewCard'
import { TopCommodities } from '@/features/dashboard/components/TopCommodities'
import { Map, Wheat, ListOrdered, Scale } from 'lucide-react'
import { getAuthSession } from '@/features/auth/api/get-role'

export const metadata = {
  title: 'Dashboard',
}

export default async function DashboardPage() {
  const session = await getAuthSession()

  try {
    const res = await getDashboardOverview({
      Cookie: `access_token=${session!.token}`
    })

    const data = res.data

    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#006241]">Ringkasan</h1>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <OverviewCard
            title="Total Lahan"
            value={data.fieldsOverview.totalCount}
            icon={Map}
          />
          <OverviewCard
            title="Total Area"
            value={`${data.fieldsOverview.totalAreaHectare} ha`}
            icon={Map}
          />
          <OverviewCard
            title="Total Riwayat Panen"
            value={data.harvestsOverview.totalRecords}
            icon={ListOrdered}
          />
          <OverviewCard
            title="Total Kuantitas Panen"
            value={`${data.harvestsOverview.totalQuantityKilograms} kg`}
            icon={Scale}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TopCommodities commodities={data.topCommodities} />
        </div>
      </div>
    )
  } catch (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight text-[#006241]">Ringkasan</h1>
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">
          Gagal memuat data dashboard. Silakan coba lagi nanti.
        </div>
      </div>
    )
  }
}
