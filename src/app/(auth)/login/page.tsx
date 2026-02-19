'use client'

/**
 * app/(auth)/login/page.tsx
 *
 * Sign-in page. Uses Supabase email + password auth.
 * On success the middleware redirects to /dashboard (or the redirectTo param).
 */

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LogIn, Video } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirectTo') ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()

    const { error: authError } =
      mode === 'signin'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (mode === 'signup') {
      setError(null)
      // Show confirmation message instead of redirecting
      setMode('signin')
      setPassword('')
      setError('Account created! Check your email to confirm, then sign in.')
      setLoading(false)
      return
    }

    router.push(redirectTo)
    router.refresh()
  }

  return (
    <div
      className="rounded-2xl border p-8"
      style={{
        background: 'rgb(17 17 24)',
        borderColor: 'rgb(28 28 44)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgb(124 92 252)' }}
        >
          <Video className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="font-syne font-black text-base leading-tight">PromptForge</div>
          <div
            className="font-mono text-[0.6rem] tracking-widest uppercase"
            style={{ color: 'rgb(107 107 130)' }}
          >
            AI Video Toolkit
          </div>
        </div>
      </div>

      {/* Heading */}
      <h1 className="font-syne font-bold text-xl mb-1">
        {mode === 'signin' ? 'Welcome back' : 'Create account'}
      </h1>
      <p className="text-sm mb-6" style={{ color: 'rgb(107 107 130)' }}>
        {mode === 'signin'
          ? 'Sign in to access your projects'
          : 'Start managing your AI video prompts'}
      </p>

      {/* Error / info message */}
      {error && (
        <div
          className="rounded-lg px-4 py-3 text-sm mb-5"
          style={{
            background:
              error.startsWith('Account')
                ? 'rgba(0,229,204,0.08)'
                : 'rgba(255,77,109,0.08)',
            border: `1px solid ${error.startsWith('Account') ? 'rgba(0,229,204,0.3)' : 'rgba(255,77,109,0.3)'}`,
            color: error.startsWith('Account') ? 'rgb(0 229 204)' : 'rgb(255 77 109)',
          }}
        >
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="email"
            className="font-mono text-[0.7rem] uppercase tracking-wider"
            style={{ color: 'rgb(107 107 130)' }}
          >
            Email
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
            className="h-10"
            style={{
              background: 'rgb(9 9 14)',
              borderColor: 'rgb(28 28 44)',
            }}
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="password"
            className="font-mono text-[0.7rem] uppercase tracking-wider"
            style={{ color: 'rgb(107 107 130)' }}
          >
            Password
          </Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'signup' ? 'Min. 8 characters' : '••••••••'}
            required
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            className="h-10"
            style={{
              background: 'rgb(9 9 14)',
              borderColor: 'rgb(28 28 44)',
            }}
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-10 font-syne font-semibold gap-2"
          style={{ background: 'rgb(124 92 252)' }}
        >
          <LogIn className="w-4 h-4" />
          {loading
            ? mode === 'signin'
              ? 'Signing in…'
              : 'Creating account…'
            : mode === 'signin'
            ? 'Sign In'
            : 'Create Account'}
        </Button>
      </form>

      {/* Toggle signin / signup */}
      <div
        className="mt-6 pt-5 text-center text-sm"
        style={{ borderTop: '1px solid rgb(28 28 44)', color: 'rgb(107 107 130)' }}
      >
        {mode === 'signin' ? (
          <>
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(null); }}
              className="font-semibold transition-colors hover:text-white"
              style={{ color: 'rgb(124 92 252)' }}
            >
              Sign up
            </button>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => { setMode('signin'); setError(null); }}
              className="font-semibold transition-colors hover:text-white"
              style={{ color: 'rgb(124 92 252)' }}
            >
              Sign in
            </button>
          </>
        )}
      </div>
    </div>
  )
}
