'use client'

import React from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { SettingsIcon, LogOutIcon, UserIcon } from 'lucide-react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

const PATH_LABELS: Record<string, string> = {
  lahan: 'Lahan',
  panen: 'Panen',
  petani: 'Petani',
  admin: 'Admin',
  dashboard: 'Dashboard',
}

function toLabel(segment: string) {
  return PATH_LABELS[segment] ?? (segment.charAt(0).toUpperCase() + segment.slice(1))
}

function buildCrumbs(pathname: string) {
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((segment, index) => ({
    label: toLabel(segment),
    href: '/' + segments.slice(0, index + 1).join('/'),
    isLast: index === segments.length - 1,
  }))
}

export function DashboardHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const crumbs = buildCrumbs(pathname)

  async function handleLogout() {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/logout`, {
      method: 'POST',
      headers: { 'x-api-key': process.env.NEXT_PUBLIC_API_KEY ?? '' },
      credentials: 'include',
    })
    router.push('/login')
  }

  return (
    <header className="bg-background flex h-14 shrink-0 items-center justify-between border-b px-5">
      {/* Left — sidebar trigger + breadcrumb */}
      <div className="flex items-center gap-3">
        <SidebarTrigger className="text-muted-foreground hover:text-foreground -ml-1 size-5 transition-colors" />
        <Separator
          orientation="vertical"
          className="data-[orientation=vertical]:h-5"
        />
        <Breadcrumb>
          <BreadcrumbList>
            {crumbs.map((crumb, index) => (
              <React.Fragment key={crumb.href}>
                <BreadcrumbItem>
                  {!crumb.isLast ? (
                    <BreadcrumbLink
                      href={crumb.href}
                      className={`text-muted-foreground hover:text-foreground text-sm transition-colors ${index < crumbs.length - 2 ? 'hidden md:block' : ''}`}
                    >
                      {crumb.label}
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="text-foreground text-sm font-semibold">
                      {crumb.label}
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>
                {!crumb.isLast && (
                  <BreadcrumbSeparator
                    className={
                      index < crumbs.length - 2 ? 'hidden md:block' : ''
                    }
                  />
                )}
              </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Right — profile */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="bg-muted text-muted-foreground hover:bg-accent hover:text-foreground flex size-9 items-center justify-center rounded-full transition-colors focus:outline-none">
            <UserIcon className="size-4.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="text-muted-foreground text-xs font-normal">
            Akun Saya
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer gap-2 text-sm">
            <SettingsIcon className="text-muted-foreground size-4" />
            Pengaturan
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer gap-2 text-sm"
            onClick={handleLogout}
          >
            <LogOutIcon className="size-4" />
            Keluar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
