import { Metadata } from 'next'
import { getStatistics, getFields } from '@/features/public/api'
import { HeroSection } from '@/features/public/components/HeroSection'
import { StatisticsSection } from '@/features/public/components/StatisticsSection'
import { AboutSection } from '@/features/public/components/AboutSection'
import { FarmerCTASection } from '@/features/public/components/FarmerCTASection'
import { ApiClientError } from '@/lib/api-client'

export const metadata: Metadata = {
  title: 'Data Pertanian Indonesia Terbuka',
  description: 'Mewujudkan transparansi data pertanian Indonesia. Platform pencatatan terbuka untuk petani, pemerintah, dan masyarakat.',
}

import { INDONESIAN_PROVINCES } from '@/lib/constants'

type PageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function PublicLandingPage({ searchParams }: PageProps) {
  const params = await searchParams
  const activeProvince = typeof params.provinsi === 'string' ? params.provinsi : undefined

  let statistics = null
  let commodities: string[] = []
  let isRateLimited = false

  try {
    const [statsRes, fieldsRes] = await Promise.all([
      getStatistics(activeProvince),
      getFields(activeProvince)
    ])

    if (statsRes.data && statsRes.data.length > 0) {
      statistics = statsRes.data[0]
      
      console.log('fieldsRes.data:', fieldsRes.data)
      // Extract unique commodities from fields response
      if (fieldsRes.data) {
        const uniqueCommodities = Array.from(
          new Set(
            fieldsRes.data
              .map(f => f.mainCommodity)
              .filter(Boolean)
          )
        ) as string[]
        commodities = uniqueCommodities.slice(0, 5) // Take top 5
      }
    }
  } catch (error) {
    if (error instanceof ApiClientError && error.status === 429) {
      isRateLimited = true
    } else if (typeof error === 'object' && error !== null && 'status' in error && (error as any).status === 429) {
      isRateLimited = true
    } else {
      console.error('Failed to fetch public data:', error)
    }
  }

  return (
    <>
      <HeroSection />
      <StatisticsSection
        statistics={statistics}
        activeProvince={activeProvince}
        availableProvinces={INDONESIAN_PROVINCES}
        commodities={commodities}
        isRateLimited={isRateLimited}
      />
      <AboutSection />
      <FarmerCTASection />
    </>
  )
}


