/**
 * app/(dashboard)/layout.tsx
 *
 * Dashboard shell — wraps all authenticated pages.
 *
 * Responsibilities:
 *  1. Auth guard — redirect to /login if no user (belt-and-suspenders over middleware).
 *  2. Pre-fetch projects server-side and pass to StoreProvider as initialState
 *     so the sidebar renders immediately without a client-side loading state.
 *  3. Render the fixed Sidebar + scrollable main area.
 */

import { redirect } from 'next/navigation'
import { getUser, createClient } from '@/lib/supabase/server'
import { rowToProject } from '@/types'
import StoreProvider from '@/store/StoreProvider'
import Sidebar from '../../components/layout/Sidebar'
import Header from '../../components/layout/Header'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // ── Auth guard ────────────────────────────────────────────────────────────
  const user = await getUser()
  if (!user) redirect('/login')

  // ── Pre-fetch projects for sidebar ────────────────────────────────────────
  const supabase = await createClient()
  const { data: projectRows } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  const projects = (projectRows ?? []).map(rowToProject)

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <StoreProvider
      initialState={{
        projects: {
          items: projects,
          activeProjectId: projects[0]?.id ?? null,
          status: 'succeeded',
          error: null,
        },
      }}
    >
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto p-5 md:p-6">
            {children}
          </main>
        </div>
      </div>
    </StoreProvider>
  )
}
