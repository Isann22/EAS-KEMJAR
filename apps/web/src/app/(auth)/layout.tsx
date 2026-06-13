import Link from 'next/link'
import { Leaf } from 'lucide-react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-brand-soft/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-brand-house/5 rounded-full blur-3xl translate-x-1/3 translate-y-1/3" />
      
      {/* Auth Navigation */}
      <nav className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-10">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-brand-house rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <span className="font-outfit font-bold text-xl text-brand-house tracking-tight">
            JejakTani
          </span>
        </Link>
      </nav>

      <main className="flex-1 flex items-center justify-center p-6 z-10">
        <div className="w-full max-w-[400px]">
          {children}
        </div>
      </main>
    </div>
  )
}
