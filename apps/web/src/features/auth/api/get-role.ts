'use server'

import { cookies } from 'next/headers'

export type AuthSession = {
  token: string
  role: string
}

export async function getAuthSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value

  if (!token) return null

  try {
    const payloadBase64 = token.split('.')[1]
    const decodedJson = Buffer.from(payloadBase64, 'base64').toString()
    const payload = JSON.parse(decodedJson)
    return { token, role: payload.role as string }
  } catch {
    return null
  }
}
