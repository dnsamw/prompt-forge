'use client'

/**
 * components/prompts/PromptsHydrator.tsx
 *
 * Invisible client component — pushes server-fetched prompts into Redux
 * on mount so client-side create/edit/delete reflect immediately without
 * a separate fetch round-trip.
 *
 * Rendered by [characterId]/page.tsx above the prompt section.
 */

import { useEffect } from 'react'
import { useAppDispatch } from '@/store/hooks'
import type { Prompt } from '@/types'

// Inline action to avoid circular imports with the slice
import { createAction } from '@reduxjs/toolkit'

const hydratePrompts = createAction<{ characterId: string; prompts: Prompt[] }>(
  'prompts/hydrateForCharacter',
)

interface Props {
  characterId: string
  prompts: Prompt[]
}

export default function PromptsHydrator({ characterId, prompts }: Props) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    dispatch(hydratePrompts({ characterId, prompts }))
  }, [characterId]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}