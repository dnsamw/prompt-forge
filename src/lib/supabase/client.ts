'use client'

/**
 * lib/supabase/client.ts
 *
 * Browser-side Supabase client — use this ONLY inside 'use client' components.
 *
 * Uses createBrowserClient from @supabase/ssr which stores the session in
 * cookies (not localStorage), making it compatible with SSR and Server Components.
 *
 * Usage:
 *   import { createClient } from '@/lib/supabase/client'
 *   const supabase = createClient()
 *   const { data } = await supabase.from('projects').select()
 */

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  )
}