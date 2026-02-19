/**
 * src/middleware.ts
 *
 * Next.js Edge Middleware — runs before every matched request.
 *
 * Responsibilities:
 *  1. Refresh the Supabase Auth session on every request (via updateSession).
 *  2. Protect dashboard routes — redirect unauthenticated users to /login.
 *  3. Redirect authenticated users away from auth pages to /dashboard.
 *
 * The matcher below excludes static assets and Next.js internals so this
 * only runs on real page/API requests.
 */

import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from './lib/supabase/middleware'

// Routes that require the user to be authenticated
const PROTECTED_PREFIXES = ['/dashboard', '/projects', '/settings']

// Routes that authenticated users should be redirected away from
const AUTH_ROUTES = ['/login', '/signup']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Always refresh the session — this is required for SSR auth to work.
  const { response, user } = await updateSession(request)

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  )
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route))

  // ── Guard: unauthenticated user hitting a protected route ──────────────────
  if (isProtected && !user) {
    const loginUrl = new URL('/login', request.url)
    // Preserve the intended destination so we can redirect back after login
    loginUrl.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // ── Guard: authenticated user hitting an auth page ─────────────────────────
  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // ── Root redirect ──────────────────────────────────────────────────────────
  if (pathname === '/') {
    return NextResponse.redirect(
      new URL(user ? '/dashboard' : '/login', request.url),
    )
  }

  // Pass through with refreshed cookies attached
  return response
}

export const config = {
  matcher: [
    /*
     * Match everything EXCEPT:
     *  - _next/static  (Next.js static assets)
     *  - _next/image   (Next.js image optimization)
     *  - favicon.ico
     *  - image files (svg, png, jpg, jpeg, gif, webp, ico)
     *
     * The negative lookahead keeps middleware off those paths for performance.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}