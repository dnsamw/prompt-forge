/**
 * app/layout.tsx
 *
 * Root layout — wraps every page in the app.
 * Keeps this lean: fonts, metadata, and the Toaster only.
 * Redux StoreProvider lives in the dashboard layout, not here,
 * so auth pages don't carry the store bundle unnecessarily.
 */

import type { Metadata } from 'next'
import { Syne, DM_Sans, DM_Mono } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

// ─── Fonts ────────────────────────────────────────────────────────────────────

const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-dm-sans',
  display: 'swap',
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-dm-mono',
  display: 'swap',
})

// ─── Metadata ─────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: {
    default: 'PromptForge',
    template: '%s · PromptForge',
  },
  description: 'AI video prompt management toolkit — organise characters, scenes, and generation prompts.',
  keywords: ['AI video', 'prompt management', 'character prompts', 'AI generation'],
}

// ─── Layout ───────────────────────────────────────────────────────────────────

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${dmSans.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground antialiased">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 2500,
          }}
        />
      </body>
    </html>
  )
}