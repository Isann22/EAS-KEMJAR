'use client'

import * as React from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboardIcon,
  MapIcon,
  ShoppingBasketIcon,
  UsersIcon,
  LeafIcon,
  LogOut,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '@/components/ui/sidebar'
import { logout } from '@/features/auth/api/auth'
import { toast } from 'sonner'

type Role = 'PETANI' | 'ADMIN'

type NavItem = {
  title: string
  url: string
  icon: React.ElementType
}

const PETANI_NAV: NavItem[] = [
  { title: 'Dashboard', url: '/petani', icon: LayoutDashboardIcon },
  { title: 'Lahan Saya', url: '/petani/lahan', icon: MapIcon },
  { title: 'Panen Saya', url: '/petani/panen', icon: ShoppingBasketIcon },
]

const ADMIN_NAV: NavItem[] = [
  { title: 'Dashboard', url: '/admin', icon: LayoutDashboardIcon },
  { title: 'Data Lahan', url: '/admin/lahan', icon: MapIcon },
  { title: 'Data Panen', url: '/admin/panen', icon: ShoppingBasketIcon },
]

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  role: Role
}

export function AppSidebar({ role, ...props }: AppSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const nav = role === 'ADMIN' ? ADMIN_NAV : PETANI_NAV
  const groupLabel = role === 'ADMIN' ? 'Menu Admin' : 'Menu Petani'

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Berhasil keluar')
      router.refresh()
    } catch (error) {
      toast.error('Gagal keluar, silakan coba lagi')
    }
  }

  return (
    <Sidebar {...props}>
      <SidebarHeader className="h-14 border-b px-4">
        <div className="flex h-full items-center gap-2">
          <LeafIcon className="text-sidebar-primary size-5 shrink-0" />
          <span className="text-primary text-base font-semibold tracking-tight">
            JejakTani
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((item) => {
                const isActive = pathname === item.url || pathname.startsWith(item.url + '/')
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className="h-9"
                    >
                      <a
                        href={item.url}
                        className={`flex items-center gap-2 ${
                          isActive
                            ? 'font-medium'
                            : 'text-sidebar-foreground/80 hover:text-sidebar-foreground'
                        }`}
                      >
                        <item.icon
                          className={`size-4 ${isActive ? 'text-sidebar-accent-foreground' : ''}`}
                        />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton 
              onClick={handleLogout} 
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="size-4 mr-2" />
              Keluar
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
