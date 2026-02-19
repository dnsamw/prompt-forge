'use client'

/**
 * components/characters/CharacterPageHeader.tsx
 *
 * Rendered at the top of the character page.
 * Sets the active character in Redux (so Breadcrumb picks up the name)
 * and renders a Delete Character button that opens the confirm dialog.
 *
 * Also mounts the DeleteCharacterDialog so it's available on this page.
 */

import { useEffect } from 'react'
import { Trash2 } from 'lucide-react'
import { useAppDispatch } from '@/store/hooks'
import { setActiveCharacter } from '@/store/slices/charactersSlice'
import { openModal } from '@/store/slices/uiSlice'
import DeleteCharacterDialog from './DeleteCharacterDialog'
import type { Character } from '@/types'

interface Props {
  character: Character
  projectId: string
  projectName: string
}

export default function CharacterPageHeader({ character, projectId, projectName }: Props) {
  const dispatch = useAppDispatch()

  // Register as the active character so Breadcrumb shows the right name
  useEffect(() => {
    dispatch(setActiveCharacter(character.id))
    return () => {
      // Clean up when leaving the character page
      dispatch(setActiveCharacter(null))
    }
  }, [character.id, dispatch])

  return (
    <>
      {/* Delete button — floated to the right of the breadcrumb area */}
      <div className="flex justify-end mb-1">
        <button
          onClick={() =>
            dispatch(openModal({ modal: 'deleteCharacter', editingId: character.id }))
          }
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all duration-150"
          style={{
            background: 'transparent',
            border: '1px solid rgb(28 28 44)',
            color: 'rgb(107 107 130)',
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget
            el.style.borderColor = 'rgba(255,77,109,0.4)'
            el.style.color = 'rgb(255 77 109)'
            el.style.background = 'rgba(255,77,109,0.06)'
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget
            el.style.borderColor = 'rgb(28 28 44)'
            el.style.color = 'rgb(107 107 130)'
            el.style.background = 'transparent'
          }}
        >
          <Trash2 className="w-3 h-3" />
          Delete Character
        </button>
      </div>

      <DeleteCharacterDialog projectId={projectId} />
    </>
  )
}