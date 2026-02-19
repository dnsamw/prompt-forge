'use client'

/**
 * components/prompts/PromptSection.tsx
 *
 * The complete prompt library section rendered on the character page.
 *
 * Renders:
 *  - Section header with count badge and "Add Prompt" button
 *  - PromptTypeFilter tab bar
 *  - Filtered list of PromptCards
 *  - Empty state when no prompts exist
 *
 * Mounts PromptFormModal and DeletePromptDialog so they're
 * available from any prompt card on this page.
 */

import { FileText, Plus } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  selectPromptsByCharacter,
  selectFilteredPrompts,
} from '@/store/slices/promptsSlice'
import { openModal } from '@/store/slices/uiSlice'
import PromptTypeFilter from './PromptTypeFilter'
import PromptCard from './PromptCard'
import PromptFormModal from './PromptFormModal'
import DeletePromptDialog from './DeletePromptDialog'
import type { Prompt } from '@/types'

interface Props {
  characterId: string
  projectId: string
  initialPrompts: Prompt[]   // SSR fallback before Redux hydration
}

export default function PromptSection({ characterId, projectId, initialPrompts }: Props) {
  const dispatch = useAppDispatch()
  const allPrompts = useAppSelector(selectPromptsByCharacter(characterId))
  const filteredPrompts = useAppSelector(selectFilteredPrompts(characterId))

  // Use store data if hydrated, else SSR data
  const prompts = allPrompts.length > 0 ? allPrompts : initialPrompts
  const filtered = allPrompts.length > 0 ? filteredPrompts : initialPrompts

  return (
    <>
      {/* ── Section header ────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-syne font-bold text-lg">Scene Prompts</h2>
            <span
              className="font-mono text-[0.67rem] px-2 py-0.5 rounded"
              style={{
                background: 'rgba(124,92,252,0.13)',
                color: 'rgb(124 92 252)',
                border: '1px solid rgba(124,92,252,0.28)',
              }}
            >
              {prompts.length}
            </span>
          </div>
          <p
            className="text-xs mt-0.5"
            style={{ color: 'rgb(107 107 130)' }}
          >
            Reference sheets, outfits, scenes, portraits & video prompts
          </p>
        </div>

        <button
          onClick={() => dispatch(openModal({ modal: 'prompt' }))}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-syne font-semibold text-sm text-white transition-all duration-200 hover:-translate-y-px flex-shrink-0"
          style={{
            background: 'rgb(124 92 252)',
            boxShadow: '0 2px 12px rgba(124,92,252,0.25)',
          }}
        >
          <Plus className="w-3.5 h-3.5" />
          Add Prompt
        </button>
      </div>

      {/* ── Filter tabs ───────────────────────────────────────────────────── */}
      {prompts.length > 0 && (
        <div className="mb-5">
          <PromptTypeFilter prompts={prompts} />
        </div>
      )}

      {/* ── Prompt list ───────────────────────────────────────────────────── */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              characterId={characterId}
            />
          ))}
        </div>
      ) : (
        <div
          className="flex flex-col items-center justify-center text-center py-16 rounded-xl border"
          style={{
            background: 'rgba(124,92,252,0.02)',
            borderColor: 'rgb(28 28 44)',
            borderStyle: 'dashed',
          }}
        >
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center mb-4"
            style={{
              background: 'rgba(124,92,252,0.08)',
              border: '1px solid rgba(124,92,252,0.2)',
            }}
          >
            <FileText className="w-6 h-6" style={{ color: 'rgba(124,92,252,0.6)' }} />
          </div>
          <p className="font-syne font-semibold text-sm mb-1">
            {prompts.length === 0 ? 'No prompts yet' : 'No prompts match this filter'}
          </p>
          <p
            className="text-xs mb-5 max-w-xs"
            style={{ color: 'rgb(107 107 130)' }}
          >
            {prompts.length === 0
              ? 'Add reference sheets, outfit changes, scene descriptions, portraits, or video prompts.'
              : 'Try selecting a different type from the tabs above.'}
          </p>
          {prompts.length === 0 && (
            <button
              onClick={() => dispatch(openModal({ modal: 'prompt' }))}
              className="flex items-center gap-2 px-4 py-2 rounded-lg font-syne font-semibold text-sm text-white transition-all duration-200 hover:-translate-y-px"
              style={{
                background: 'rgb(124 92 252)',
                boxShadow: '0 2px 12px rgba(124,92,252,0.25)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              Add First Prompt
            </button>
          )}
        </div>
      )}

      {/* Modals — mounted once for the whole section */}
      <PromptFormModal characterId={characterId} projectId={projectId} />
      <DeletePromptDialog characterId={characterId} projectId={projectId} />
    </>
  )
}