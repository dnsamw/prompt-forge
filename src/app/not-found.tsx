/**
 * app/not-found.tsx
 *
 * Rendered by Next.js when notFound() is called or a route doesn't exist.
 */

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center">
      <div>
        <div
          className="font-mono text-[0.65rem] tracking-widest uppercase mb-4"
          style={{ color: 'rgb(107 107 130)' }}
        >
          404
        </div>
        <h1 className="font-syne font-black text-3xl mb-3">Page not found</h1>
        <p className="text-sm mb-8" style={{ color: 'rgb(107 107 130)' }}>
          The page you&apos;re looking for doesn&apos;t exist or you don&apos;t have access to it.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-semibold transition-colors"
          style={{ color: 'rgb(124 92 252)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}