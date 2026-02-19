/**
 * lib/supabase/middleware.ts
 *
 * Core session-refresh logic extracted from middleware.ts so it can be
 * tested independently and kept separate from routing concerns.
 *
 * What this does:
 *  1. Calls supabase.auth.getUser() to validate + refresh the session token.
 *  2. Writes the refreshed token back to the request cookies so Server
 *     Components downstream get a valid session without making another
 *     network call.
 *  3. Writes the refreshed token to the response cookies so the browser
 *     replaces its old (possibly expired) token.
 *  4. Returns { supabase, response, user } so middleware.ts can make
 *     redirect decisions based on auth state.
 *
 * ⚠️  Never call supabase.auth.getSession() here — it doesn't revalidate
 *     the JWT with the Supabase Auth server and is unsafe in middleware.
 */

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/types'

export async function updateSession(request: NextRequest) {
  // Start with a response that passes the request through unchanged.
  // We may mutate cookies on it below.
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // Step 1: write to the *request* so downstream server code sees the
          // refreshed token immediately in this request cycle.
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )

          // Step 2: rebuild the response with the updated request cookies,
          // then write the same cookies to the *response* so the browser
          // stores the refreshed token.
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // IMPORTANT: This is the call that actually refreshes the session.
  // Do not remove it. Do not replace with getSession().
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return { supabase, response: supabaseResponse, user }
}