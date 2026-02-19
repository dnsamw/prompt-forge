'use client'

/**
 * components/prompts/PromptTypeFilter.tsx
 *
 * Horizontal tab bar that filters the visible prompts by type.
 * "All" tab is always shown; type tabs only appear when that type has prompts.
 */

import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setActiveFilter, selectActiveFilter } from '@/store/slices/promptsSlice'
import { PROMPT_TYPES, PROMPT_TYPE_ORDER } from '@/constants/promptTypes'
import { cn } from '@/lib/utils'
import type { Prompt, PromptType } from '@/types'

interface Props {
  prompts: Prompt[]
}

export default function PromptTypeFilter({ prompts }: Props) {
  const dispatch = useAppDispatch()
  const activeFilter = useAppSelector(selectActiveFilter)

  // Count per type — only show tabs for types that have at least one prompt
  const counts = prompts.reduce<Record<string, number>>((acc, p) => {
    acc[p.type] = (acc[p.type] ?? 0) + 1
    return acc
  }, {})

  const tabBase = [
    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-syne font-semibold',
    'border transition-all duration-150 whitespace-nowrap',
  ].join(' ')

  const activeStyle = {
    background: 'rgba(124,92,252,0.12)',
    borderColor: 'rgb(124 92 252)',
    color: 'rgb(124 92 252)',
  }
  const inactiveStyle = {
    background: 'rgb(21 21 31)',
    borderColor: 'rgb(28 28 44)',
    color: 'rgb(107 107 130)',
  }

  function tabStyle(isActive: boolean) {
    return isActive ? activeStyle : inactiveStyle
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {/* All tab */}
      <button
        className={tabBase}
        style={tabStyle(activeFilter === 'all')}
        onClick={() => dispatch(setActiveFilter('all'))}
        onMouseEnter={(e) => {
          if (activeFilter !== 'all') {
            e.currentTarget.style.borderColor = 'rgba(124,92,252,0.4)'
            e.currentTarget.style.color = 'rgb(232 232 240)'
          }
        }}
        onMouseLeave={(e) => {
          if (activeFilter !== 'all') {
            Object.assign(e.currentTarget.style, inactiveStyle)
          }
        }}
      >
        All
        <span
          className="font-mono text-[0.62rem] px-1 py-0.5 rounded"
          style={{
            background: 'rgba(124,92,252,0.15)',
            color: 'rgb(124 92 252)',
          }}
        >
          {prompts.length}
        </span>
      </button>

      {/* Per-type tabs */}
      {PROMPT_TYPE_ORDER.filter((type) => (counts[type] ?? 0) > 0).map((type) => {
        const cfg = PROMPT_TYPES[type]
        const isActive = activeFilter === type
        return (
          <button
            key={type}
            className={tabBase}
            style={tabStyle(isActive)}
            onClick={() => dispatch(setActiveFilter(type as PromptType))}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.borderColor = 'rgba(124,92,252,0.4)'
                e.currentTarget.style.color = 'rgb(232 232 240)'
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) Object.assign(e.currentTarget.style, inactiveStyle)
            }}
          >
            {cfg.label}
            <span
              className="font-mono text-[0.62rem] px-1 py-0.5 rounded"
              style={{
                background: 'rgba(124,92,252,0.15)',
                color: 'rgb(124 92 252)',
              }}
            >
              {counts[type]}
            </span>
          </button>
        )
      })}
    </div>
  )
}