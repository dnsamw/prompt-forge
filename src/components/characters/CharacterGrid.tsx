'use client'

/**
 * components/characters/CharacterGrid.tsx
 *
 * Renders the responsive character card grid for the project page.
 * Reads characters from Redux (hydrated by CharacterGridHydrator).
 * Mounts the CharacterFormModal and DeleteCharacterDialog so they
 * are available when triggered from anywhere on this page.
 */

import { UserRound, Plus } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectCharactersByProject } from '@/store/slices/charactersSlice'
import { openModal } from '@/store/slices/uiSlice'
import CharacterCard from './CharacterCard'
import CharacterFormModal from './CharacterFormModal'
import DeleteCharacterDialog from './DeleteCharacterDialog'
import type { Character } from '@/types'

interface Props {
  projectId: string
  initialCharacters: Character[]   // SSR fallback before hydration
}

export default function CharacterGrid({ projectId, initialCharacters }: Props) {
  const dispatch = useAppDispatch()
  const storeCharacters = useAppSelector(selectCharactersByProject(projectId))

  // Prefer store data (reflects real-time create/delete); fall back to SSR data
  const characters = storeCharacters.length > 0 ? storeCharacters : initialCharacters

  return (
    <>
      {characters.length === 0 ? (
        /* ── Empty state ───────────────────────────────────────────────────── */
        <div
          className="flex flex-col items-center justify-center text-center py-20 px-6 rounded-xl border"
          style={{
            background: 'rgba(124,92,252,0.03)',
            borderColor: 'rgb(28 28 44)',
            borderStyle: 'dashed',
          }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
            style={{
              background: 'rgba(124,92,252,0.08)',
              border: '1px solid rgba(124,92,252,0.2)',
            }}
          >
            <UserRound
              className="w-7 h-7"
              style={{ color: 'rgb(124 92 252)' }}
            />
          </div>
          <p className="font-syne font-semibold text-base mb-1">No characters yet</p>
          <p
            className="text-sm mb-5 max-w-xs"
            style={{ color: 'rgb(107 107 130)' }}
          >
            Create your first character to start building AI video prompts.
          </p>
          <button
            onClick={() => dispatch(openModal({ modal: 'character' }))}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-syne font-semibold text-sm text-white transition-all duration-200 hover:-translate-y-px"
            style={{
              background: 'rgb(124 92 252)',
              boxShadow: '0 2px 12px rgba(124,92,252,0.25)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Character
          </button>
        </div>
      ) : (
        /* ── Character grid ─────────────────────────────────────────────────── */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {characters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              projectId={projectId}
            />
          ))}
        </div>
      )}

      {/* Modals mounted here — triggered by dispatch from any child */}
      <CharacterFormModal projectId={projectId} />
      <DeleteCharacterDialog projectId={projectId} />
    </>
  )
}