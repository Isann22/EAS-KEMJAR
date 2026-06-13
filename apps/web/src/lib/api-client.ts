const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? ''
const API_KEY = process.env.NEXT_PUBLIC_API_KEY ?? ''

// Helper to check if we're on server or client
const isServer = typeof window === 'undefined'

export class ApiClientError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiClientError'
  }
}

export type ApiResponse<T> = {
  data: T
  meta?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Helper to build full URL (handles server-side vs client-side)
function buildUrl(path: string): string {
  // On server-side (SSR), use internal URL. On client, use BASE_URL
  return isServer && !BASE_URL.startsWith('http')
    ? `http://localhost:3000${path}` // Internal server-to-server call
    : `${BASE_URL}${path}` // Client-side or external call
}

// Helper to handle response (204 or JSON)
async function handleResponse<T>(res: Response): Promise<ApiResponse<T>> {
  if (res.status === 204) {
    return { data: null as T }
  }
  return res.json() as Promise<ApiResponse<T>>
}

async function throwError(res: Response): Promise<never> {
  let body: { error?: { code?: string; message?: string } } = {}
  try { body = await res.json() } catch { /* non-JSON */ }
  throw new ApiClientError(
    body.error?.code ?? 'UNKNOWN_ERROR',
    body.error?.message ?? `Request gagal (${res.status})`,
    res.status,
  )
}

async function refresh() {
  const url = buildUrl('/api/v1/auth/refresh')
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'x-api-key': API_KEY },
    credentials: 'include',
  })
  if (!res.ok) {
    throw new ApiClientError('AUTH_REFRESH_FAILED', 'Sesi habis, silakan login kembali.', 401)
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<ApiResponse<T>> {
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
    ...(init.headers ?? {}),
  }

  const url = buildUrl(path)
  const fetchOptions = { ...init, headers, credentials: 'include' as RequestCredentials }

  const res = await fetch(url, fetchOptions)

  // Handle 401 with token refresh
  if (res.status === 401) {
    await refresh()
    const retry = await fetch(url, fetchOptions)
    if (!retry.ok) await throwError(retry)
    return handleResponse<T>(retry)
  }

  if (!res.ok) await throwError(res)
  return handleResponse<T>(res)
}

export async function apiPost<T>(path: string, body: any, init: RequestInit = {}): Promise<ApiResponse<T>> {
  return apiFetch<T>(path, {
    method: 'POST',
    body: JSON.stringify(body),
    ...init,
  })
}

