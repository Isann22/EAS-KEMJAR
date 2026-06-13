import { getAuthSession } from '@/features/auth/api/get-role'
import { getFields } from '@/features/fields/api'
import { FieldManager } from '@/features/fields/components/FieldManager'

export const metadata = {
  title: 'Lahan Saya | JejakTani',
}

export default async function LahanPage() {
  const session = await getAuthSession()

  try {
    const res = await getFields({
      Cookie: `access_token=${session!.token}`
    })

    return (
      <div className="container mx-auto">
        <FieldManager initialFields={res.data} />
      </div>
    )
  } catch (error) {
    return (
      <div className="container mx-auto">
        <h1 className="text-2xl font-bold font-outfit text-brand-house mb-4">Lahan Saya</h1>
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-800">
          Gagal memuat data lahan. Silakan coba lagi nanti.
        </div>
      </div>
    )
  }
}
