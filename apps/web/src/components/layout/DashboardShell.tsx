'use client'

import { AppSidebar } from '@/components/layout/AppSidebar'
import { DashboardHeader } from '@/components/layout/DashboardHeader'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

type Role = 'PETANI' | 'ADMIN'

export function DashboardShell({
  children,
  role,
}: {
  children: React.ReactNode
  role: Role
}) {
  return (
    <SidebarProvider>
      <AppSidebar role={role} />
      <SidebarInset>
        <DashboardHeader />
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}
