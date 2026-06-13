import { NextRequest, NextResponse } from 'next/server'

const PROTECTED_PATHS = ['/petani', '/admin']
const AUTH_PATHS = ['/login', '/daftar']

function decodeJwtRole(token: string): string | null {
  try {
    const payloadBase64 = token.split('.')[1]
    const decoded = atob(payloadBase64)
    const payload = JSON.parse(decoded)
    return payload.role ?? null
  } catch {
    return null
  }
}

function getDashboardPath(role: string | null): string {
  return role === 'ADMIN' ? '/admin' : '/petani'
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('access_token')?.value

  const isProtected = PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
  const isAuthPage = AUTH_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )

  // Not logged in → trying to access protected route → redirect to login
  if (isProtected && !token) {
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  // Already logged in → trying to access auth pages → redirect to dashboard
  if (isAuthPage && token) {
    const role = decodeJwtRole(token)
    const dashboardUrl = new URL(getDashboardPath(role), request.url)
    return NextResponse.redirect(dashboardUrl)
  }

  // Role-path mismatch: logged in user accessing wrong dashboard
  if (isProtected && token) {
    const role = decodeJwtRole(token)
    const isAdminPath = pathname === '/admin' || pathname.startsWith('/admin/')
    const isPetaniPath = pathname === '/petani' || pathname.startsWith('/petani/')

    // PETANI trying to access /admin/* → redirect to /petani
    if (isAdminPath && role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/petani', request.url))
    }

    // ADMIN trying to access /petani/* → redirect to /admin
    if (isPetaniPath && role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
