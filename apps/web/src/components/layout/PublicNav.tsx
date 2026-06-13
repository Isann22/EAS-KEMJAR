import Link from 'next/link'
import { Leaf } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function PublicNav() {
  return (
    <header className="sticky top-0 z-50 w-full bg-[#ffffff] border-b border-border shadow-[var(--shadow-nav)]">
      <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-brand-green/10 p-1.5 rounded-md group-hover:bg-brand-green/20 transition-colors">
            <Leaf className="h-5 w-5 text-brand" />
          </div>
          <span className="font-heading font-semibold text-lg text-brand tracking-tight">
            JejakTani
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Button asChild className="btn-pill" variant="default">
            <Link href="/daftar">Bergabung sebagai Petani</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
