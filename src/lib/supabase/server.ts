/**
 * lib/supabase/server.ts
 *
 * Server-side Supabase client — use this in:
 *   - Server Components
 *   - Server Actions  ('use server')
 *   - Route Handlers  (app/api/**)
 *
 * NEVER import this in 'use client' components — it depends on next/headers
 * which is not available in the browser bundle.
 *
 * The function is async because Next.js 15 made cookies() async.
 *
 * Usage:
 *   import { createClient } from '@/lib/supabase/server'
 *   const supabase = await createClient()
 *   const { data: { user } } = await supabase.auth.getUser()
 */

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types'

export async function createClient() {
  // In Next.js 15, cookies() returns a Promise — must be awaited
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // setAll was called from a Server Component — safe to ignore.
            // The middleware is responsible for refreshing the session cookie,
            // so the user session will still be valid on the next request.
          }
        },
      },
    },
  )
}

// ─── Auth helpers ─────────────────────────────────────────────────────────────
// Convenience wrappers used in layouts and page-level guards.

/**
 * Returns the authenticated user or null.
 * Always uses getUser() (NOT getSession()) on the server — getUser() makes
 * a network call to validate the JWT with the Supabase Auth server, which
 * is the only safe approach inside server code.
 */
export async function getUser() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error) return null
  return user
}

/**
 * Returns the full session or null.
 * Note: prefer getUser() for auth guards — getSession() trusts the local
 * cookie without revalidating with the server.
 */
export async function getSession() {
  const supabase = await createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()
  return session
}
