import { Skeleton } from '@/components/ui/skeleton'

export default function PublicLoading() {
  return (
    <div className="w-full flex flex-col">
      {/* Hero Skeleton */}
      <section className="bg-canvas py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <Skeleton className="h-8 w-40 mb-6 bg-brand-green/10" />
          <Skeleton className="h-16 w-3/4 max-w-2xl mb-6 bg-brand-green/5" />
          <Skeleton className="h-20 w-full max-w-3xl bg-house/5" />
        </div>
      </section>

      {/* Statistics Skeleton */}
      <section className="py-12 md:py-16 bg-ceramic">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row justify-between gap-6 mb-8">
            <div>
              <Skeleton className="h-8 w-64 mb-2 bg-house/10" />
              <Skeleton className="h-12 w-full max-w-xl bg-house/5" />
            </div>
            <Skeleton className="h-11 w-full max-w-xs bg-white" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-32 w-full bg-white rounded-xl" />
            <Skeleton className="h-32 w-full bg-white rounded-xl" />
            <Skeleton className="h-32 w-full bg-white rounded-xl" />
          </div>
        </div>
      </section>
    </div>
  )
}
