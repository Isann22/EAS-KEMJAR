import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { getAuthSession } from '@/features/auth/api/get-role'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getAuthSession()
  const role: 'PETANI' | 'ADMIN' = (session?.role === 'ADMIN' || session?.role === 'PETANI') 
    ? session.role 
    : 'PETANI'

  return (
    <SidebarProvider>
      <AppSidebar role={role} />
      <main className="flex-1 overflow-auto bg-[#f2f0eb]">
        <div className="flex h-14 items-center gap-4 border-b border-black/5 bg-white px-4 lg:h-[60px] lg:px-6">
          <SidebarTrigger />
        </div>
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </SidebarProvider>
  )
}
