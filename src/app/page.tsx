/**
 * app/page.tsx
 *
 * Root route — the middleware handles redirecting / to /login or /dashboard,
 * but we keep this file as a fallback in case middleware is bypassed.
 */

import { redirect } from 'next/navigation'
import { getUser } from '@/lib/supabase/server'

export default async function RootPage() {
  const user = await getUser()
  redirect(user ? '/dashboard' : '/login')
}