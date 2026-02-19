'use client'

/**
 * components/characters/CharacterGridHydrator.tsx
 *
 * Invisible client component — its only job is to push server-fetched
 * characters into the Redux store on mount so subsequent client-side
 * interactions (create / delete) reflect immediately.
 *
 * Rendered by the [projectId]/page.tsx Server Component above the grid.
 */

import { useEffect } from 'react'
import { useAppDispatch } from '@/store/hooks'
import { setActiveCharacter } from '@/store/slices/charactersSlice'
import { setActiveProject } from '@/store/slices/projectsSlice'
import type { Character } from '@/types'

// We import the action creator directly to avoid a circular dep with the slice
import { createAction } from '@reduxjs/toolkit'

const hydrateCharacters = createAction<{ projectId: string; characters: Character[] }>(
  'characters/hydrateForProject',
)

interface Props {
  projectId: string
  characters: Character[]
}

export default function CharacterGridHydrator({ projectId, characters }: Props) {
  const dispatch = useAppDispatch()

  useEffect(() => {
    dispatch(setActiveProject(projectId))
    dispatch(setActiveCharacter(null))
    // Hydrate via the byProject map — handled in charactersSlice extraReducers
    dispatch(hydrateCharacters({ projectId, characters }))
  }, [projectId]) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}