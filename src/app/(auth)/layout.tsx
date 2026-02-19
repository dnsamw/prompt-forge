/**
 * app/(auth)/layout.tsx
 *
 * Minimal layout for auth pages (login, signup).
 * No sidebar, no store — just a centred card on the dark background.
 */

import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign In',
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Subtle radial glow behind the card */}
      <div
        className="pointer-events-none fixed inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 40%, rgba(124,92,252,0.15), transparent)',
        }}
      />
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </div>
  )
}