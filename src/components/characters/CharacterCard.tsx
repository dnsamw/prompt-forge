'use client'

/**
 * components/characters/CharacterCard.tsx
 *
 * Single character card shown in the project grid.
 * Clicking navigates to the character page.
 * Shows the portrait image (if uploaded), name, ethnicity, and prompt count.
 */

import Link from 'next/link'
import Image from 'next/image'
import { UserRound, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Character } from '@/types'

interface Props {
  character: Character
  projectId: string
}

export default function CharacterCard({ character, projectId }: Props) {
  const href = `/projects/${projectId}/characters/${character.id}`
  const promptCount = character.promptCount ?? 0

  return (
    <Link
      href={href}
      className={cn(
        'group block rounded-xl border p-0 overflow-hidden',
        'transition-all duration-200',
        'hover:-translate-y-1',
      )}
      style={{
        background: 'rgb(21 21 31)',
        borderColor: 'rgb(28 28 44)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'rgba(124,92,252,0.45)'
        e.currentTarget.style.boxShadow = '0 8px 28px rgba(124,92,252,0.12)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgb(28 28 44)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* ── Portrait image / placeholder ─────────────────────────────────── */}
      <div
        className="w-full overflow-hidden"
        style={{
          height: '160px',
          background: 'rgba(124,92,252,0.06)',
          borderBottom: '1px solid rgb(28 28 44)',
        }}
      >
        {character.imageUrl ? (
          <Image
            src={character.imageUrl}
            alt={character.name}
            width={400}
            height={160}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <UserRound
              className="w-10 h-10"
              style={{ color: 'rgba(124,92,252,0.3)' }}
            />
          </div>
        )}
      </div>

      {/* ── Card body ─────────────────────────────────────────────────────── */}
      <div className="px-4 py-4">
        <div className="font-syne font-bold text-[0.95rem] truncate mb-0.5">
          {character.name}
        </div>

        {character.ethnicity && (
          <div
            className="text-[0.72rem] truncate mb-3"
            style={{ color: 'rgb(107 107 130)' }}
          >
            {character.ethnicity}
          </div>
        )}

        {/* Category badges — show first 3 */}
        <div className="flex flex-wrap gap-1 mb-3">
          {Object.keys(character.data ?? {})
            .slice(0, 3)
            .map((key) => (
              <span
                key={key}
                className="font-mono text-[0.6rem] px-1.5 py-0.5 rounded"
                style={{
                  background: 'rgba(124,92,252,0.1)',
                  color: 'rgb(124 92 252)',
                  border: '1px solid rgba(124,92,252,0.22)',
                }}
              >
                {key}
              </span>
            ))}
          {Object.keys(character.data ?? {}).length > 3 && (
            <span
              className="font-mono text-[0.6rem] px-1.5 py-0.5 rounded"
              style={{ color: 'rgb(107 107 130)' }}
            >
              +{Object.keys(character.data ?? {}).length - 3} more
            </span>
          )}
        </div>

        {/* Footer: prompt count + arrow */}
        <div className="flex items-center justify-between">
          <span
            className="font-mono text-[0.65rem]"
            style={{ color: 'rgb(107 107 130)' }}
          >
            {promptCount} prompt{promptCount !== 1 ? 's' : ''}
          </span>
          <ChevronRight
            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
            style={{ color: 'rgb(107 107 130)' }}
          />
        </div>
      </div>
    </Link>
  )
}