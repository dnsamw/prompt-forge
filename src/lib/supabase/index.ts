/**
 * lib/supabase/index.ts
 *
 * Re-exports for convenience.
 *
 * Don't use this barrel in Server Components or middleware — import
 * directly from the specific file to avoid bundling both clients together.
 *
 * Safe to use from shared utility files that need the type of the client.
 */

export { createClient as createBrowserSupabaseClient } from './client'
export { createClient as createServerSupabaseClient, getUser, getSession } from './server'
export { updateSession } from './middleware'