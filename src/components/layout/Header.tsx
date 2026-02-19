'use client'

/**
 * components/layout/Header.tsx
 *
 * Sticky top header bar for the dashboard shell.
 *
 * Renders:
 *  - Hamburger button (mobile only) — toggles the sidebar drawer
 *  - Breadcrumb (reads from Redux uiSlice, updated by page components)
 *  - Right-side action slot (populated per-page via a context or Redux)
 *  - User avatar / sign-out button
 *
 * The breadcrumb and actions are driven by the URL so this component
 * doesn't need page-specific knowledge — each page's header component
 * handles its own actions directly.
 */

import { Menu } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { toggleSidebar, selectSidebarOpen } from '@/store/slices/uiSlice'
import Breadcrumb from './Breadcrumb'
import UserMenu from './UserMenu'

export default function Header() {
  const dispatch = useAppDispatch()

  return (
    <header
      className="flex items-center gap-3 px-4 md:px-6 h-14 flex-shrink-0 sticky top-0 z-20"
      style={{
        background: 'rgb(17 17 24)',
        borderBottom: '1px solid rgb(28 28 44)',
      }}
    >
      {/* ── Hamburger (mobile only) ─────────────────────────────────────────── */}
      <button
        onClick={() => dispatch(toggleSidebar())}
        className={[
          'md:hidden p-2 -ml-1 rounded-lg transition-colors duration-150',
          'text-[rgb(107,107,130)] hover:text-white hover:bg-white/5',
        ].join(' ')}
        aria-label="Toggle sidebar"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* ── Breadcrumb ──────────────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0">
        <Breadcrumb />
      </div>

      {/* ── User menu ───────────────────────────────────────────────────────── */}
      <UserMenu />
    </header>
  )
}