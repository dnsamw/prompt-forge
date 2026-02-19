/**
 * store/slices/charactersSlice.ts
 *
 * Manages characters scoped to the currently active project.
 * When the user switches projects, the slice is reset and new characters
 * are loaded for that project.
 */

import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from '@reduxjs/toolkit'
import type { Character } from '@/types'
import { rowToCharacter } from '@/types'
import type { CharacterCategorySchema } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { adjustCharacterCount } from './projectsSlice'

// ─── State ────────────────────────────────────────────────────────────────────

interface CharactersState {
  /** Characters keyed by projectId for quick cross-project access */
  byProject: Record<string, Character[]>
  /** The character page currently open */
  activeCharacterId: string | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: CharactersState = {
  byProject: {},
  activeCharacterId: null,
  status: 'idle',
  error: null,
}

// ─── Async thunks ─────────────────────────────────────────────────────────────

/** Fetch all characters for a given project */
export const fetchCharacters = createAsyncThunk(
  'characters/fetchByProject',
  async (projectId: string, { rejectWithValue }) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('characters')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })

    if (error) return rejectWithValue(error.message)
    return { projectId, characters: data.map(rowToCharacter) }
  },
)

/** Create a new character */
export const createCharacter = createAsyncThunk(
  'characters/create',
  async (
    payload: {
      projectId: string
      data: Record<string, Record<string, string>>
      schema: CharacterCategorySchema[]
    },
    { dispatch, rejectWithValue },
  ) => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return rejectWithValue('Not authenticated')

    // Extract denormalized fields for fast querying
    const name = payload.data?.subject?.name || 'Unnamed'
    const ethnicity = payload.data?.subject?.ethnicity || null

    const { data, error } = await supabase
      .from('characters')
      .insert({
        project_id: payload.projectId,
        user_id: user.id,
        name,
        ethnicity,
        data: payload.data,
        schema: payload.schema,
      })
      .select()
      .single()

    if (error) return rejectWithValue(error.message)

    // Keep project character count in sync
    dispatch(adjustCharacterCount({ projectId: payload.projectId, delta: 1 }))

    return { projectId: payload.projectId, character: rowToCharacter(data) }
  },
)

/** Update character image URL after upload to Supabase Storage */
export const updateCharacterImage = createAsyncThunk(
  'characters/updateImage',
  async (
    { id, projectId, imageUrl }: { id: string; projectId: string; imageUrl: string | null },
    { rejectWithValue },
  ) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('characters')
      .update({ image_url: imageUrl, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) return rejectWithValue(error.message)
    return { projectId, character: rowToCharacter(data) }
  },
)

/** Delete a character */
export const deleteCharacter = createAsyncThunk(
  'characters/delete',
  async (
    { id, projectId }: { id: string; projectId: string },
    { dispatch, rejectWithValue },
  ) => {
    const supabase = createClient()
    const { error } = await supabase
      .from('characters')
      .delete()
      .eq('id', id)

    if (error) return rejectWithValue(error.message)

    dispatch(adjustCharacterCount({ projectId, delta: -1 }))
    return { id, projectId }
  },
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const charactersSlice = createSlice({
  name: 'characters',
  initialState,
  reducers: {
    hydrate(state, action: PayloadAction<Partial<CharactersState>>) {
      return { ...state, ...action.payload }
    },

    setActiveCharacter(state, action: PayloadAction<string | null>) {
      state.activeCharacterId = action.payload
    },

    /** Increment/decrement prompt count locally without a refetch */
    adjustPromptCount(
      state,
      action: PayloadAction<{ characterId: string; projectId: string; delta: number }>,
    ) {
      const { characterId, projectId, delta } = action.payload
      const chars = state.byProject[projectId]
      if (!chars) return
      const char = chars.find((c) => c.id === characterId)
      if (char) {
        char.promptCount = (char.promptCount ?? 0) + delta
      }
    },

    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // ── hydrateForProject (dispatched by CharacterGridHydrator) ──
    builder.addCase(
      'characters/hydrateForProject',
      (state, action: { type: string; payload: { projectId: string; characters: Character[] } }) => {
        state.byProject[action.payload.projectId] = action.payload.characters
        state.status = 'succeeded'
      },
    )

    // ── fetchCharacters ──
    builder
      .addCase(fetchCharacters.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchCharacters.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.byProject[action.payload.projectId] = action.payload.characters
      })
      .addCase(fetchCharacters.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as string
      })

    // ── createCharacter ──
    builder
      .addCase(createCharacter.fulfilled, (state, action) => {
        const { projectId, character } = action.payload
        if (!state.byProject[projectId]) state.byProject[projectId] = []
        state.byProject[projectId].unshift(character)
        state.activeCharacterId = character.id
      })
      .addCase(createCharacter.rejected, (state, action) => {
        state.error = action.payload as string
      })

    // ── updateCharacterImage ──
    builder
      .addCase(updateCharacterImage.fulfilled, (state, action) => {
        const { projectId, character } = action.payload
        const chars = state.byProject[projectId]
        if (!chars) return
        const idx = chars.findIndex((c) => c.id === character.id)
        if (idx !== -1) chars[idx] = character
      })
      .addCase(updateCharacterImage.rejected, (state, action) => {
        state.error = action.payload as string
      })

    // ── deleteCharacter ──
    builder
      .addCase(deleteCharacter.fulfilled, (state, action) => {
        const { id, projectId } = action.payload
        if (state.byProject[projectId]) {
          state.byProject[projectId] = state.byProject[projectId].filter(
            (c) => c.id !== id,
          )
        }
        if (state.activeCharacterId === id) state.activeCharacterId = null
      })
      .addCase(deleteCharacter.rejected, (state, action) => {
        state.error = action.payload as string
      })
  },
})

export const {
  hydrate,
  setActiveCharacter,
  adjustPromptCount,
  clearError,
} = charactersSlice.actions

export default charactersSlice.reducer

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectCharactersByProject = (projectId: string) =>
  (state: { characters: CharactersState }) =>
    state.characters.byProject[projectId] ?? []

export const selectActiveCharacter = (state: { characters: CharactersState }) => {
  const id = state.characters.activeCharacterId
  if (!id) return null
  for (const chars of Object.values(state.characters.byProject)) {
    const found = chars.find((c) => c.id === id)
    if (found) return found
  }
  return null
}

export const selectCharacterById = (id: string) =>
  (state: { characters: CharactersState }) => {
    for (const chars of Object.values(state.characters.byProject)) {
      const found = chars.find((c) => c.id === id)
      if (found) return found
    }
    return null
  }

export const selectCharactersStatus = (state: { characters: CharactersState }) =>
  state.characters.status

export const selectCharactersError = (state: { characters: CharactersState }) =>
  state.characters.error