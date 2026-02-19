'use client'

/**
 * components/layout/UserMenu.tsx
 *
 * User avatar + dropdown in the header.
 * Shows first letter of the user's email as the avatar.
 * Dropdown: Sign Out.
 */

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

export default function UserMenu() {
  const router = useRouter()
  const [email, setEmail] = useState<string>('')
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Fetch the user email client-side
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setEmail(data.user.email)
    })
  }, [])

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const initial = email ? email[0].toUpperCase() : '?'

  return (
    <div className="relative flex-shrink-0" ref={menuRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex items-center gap-2 px-2 py-1.5 rounded-lg',
          'transition-colors duration-150',
          'hover:bg-white/5',
          open && 'bg-white/5',
        )}
      >
        {/* Avatar */}
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 font-syne font-bold text-xs text-white"
          style={{ background: 'rgb(124 92 252)' }}
        >
          {initial}
        </div>
        {/* Email — hidden on small screens */}
        {email && (
          <span
            className="hidden sm:block text-xs max-w-[120px] truncate"
            style={{ color: 'rgb(152 152 170)' }}
          >
            {email}
          </span>
        )}
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200',
            open && 'rotate-180',
          )}
          style={{ color: 'rgb(107 107 130)' }}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 w-48 rounded-xl py-1 z-50"
          style={{
            background: 'rgb(21 21 31)',
            border: '1px solid rgb(37 37 53)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          }}
        >
          {/* User info */}
          <div
            className="px-3 py-2.5 mb-1"
            style={{ borderBottom: '1px solid rgb(37 37 53)' }}
          >
            <div
              className="font-mono text-[0.62rem] uppercase tracking-wider mb-0.5"
              style={{ color: 'rgb(107 107 130)' }}
            >
              Signed in as
            </div>
            <div className="text-xs font-medium truncate">{email}</div>
          </div>

          {/* Sign out */}
          <button
            onClick={handleSignOut}
            className={cn(
              'w-full flex items-center gap-2.5 px-3 py-2 text-sm',
              'transition-colors duration-150',
              'text-[rgb(107,107,130)] hover:text-[rgb(255,77,109)]',
              'hover:bg-[rgba(255,77,109,0.06)]',
            )}
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  )
}