import type { Metadata } from 'next'
import { Inter, Lora } from 'next/font/google'
import '../styles/globals.css'

/**
 * Inter — pengganti SoDoSans (proprietary Starbucks font).
 * Humanist geometric, kerning mirip, mendukung -0.01em tracking.
 * Ref: DESIGN.md §3 "Note on Font Substitutes"
 */
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

/**
 * Lora — pengganti "Lander Tall" serif.
 * Dipakai hanya untuk headline editorial / feature hero moments.
 * Ref: DESIGN.md §3 — "Rewards Serif: Lander Tall → Lora"
 */
const lora = Lora({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  style: ['normal', 'italic'],
})

export const metadata: Metadata = {
  title: {
    default: 'JejakTani',
    template: '%s | JejakTani',
  },
  description: 'Platform manajemen pertanian JejakTani',
}

import { Toaster } from '@/components/ui/sonner'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} ${lora.variable} h-full antialiased`}>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  )
}
