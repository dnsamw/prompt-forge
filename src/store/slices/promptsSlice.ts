/**
 * store/slices/promptsSlice.ts
 *
 * Manages scene prompts scoped to a character.
 * Prompts are keyed by characterId for O(1) lookup on the character page.
 */

import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from '@reduxjs/toolkit'
import type { Prompt, PromptType, PromptFormValues } from '@/types'
import { rowToPrompt } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { adjustPromptCount } from './charactersSlice'

// ─── State ────────────────────────────────────────────────────────────────────

interface PromptsState {
  byCharacter: Record<string, Prompt[]>
  /** Which prompt type tab is active on the character page */
  activeFilter: PromptType | 'all'
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: PromptsState = {
  byCharacter: {},
  activeFilter: 'all',
  status: 'idle',
  error: null,
}

// ─── Async thunks ─────────────────────────────────────────────────────────────

/** Fetch all prompts for a given character */
export const fetchPrompts = createAsyncThunk(
  'prompts/fetchByCharacter',
  async (characterId: string, { rejectWithValue }) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('prompts')
      .select('*')
      .eq('character_id', characterId)
      .order('created_at', { ascending: false })

    if (error) return rejectWithValue(error.message)
    return { characterId, prompts: data.map(rowToPrompt) }
  },
)

/** Add a new prompt to a character */
export const createPrompt = createAsyncThunk(
  'prompts/create',
  async (
    payload: {
      characterId: string
      projectId: string
      values: PromptFormValues
    },
    { dispatch, rejectWithValue },
  ) => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return rejectWithValue('Not authenticated')

    const { data, error } = await supabase
      .from('prompts')
      .insert({
        character_id: payload.characterId,
        project_id: payload.projectId,
        user_id: user.id,
        type: payload.values.type,
        fields: payload.values.fields,
      })
      .select()
      .single()

    if (error) return rejectWithValue(error.message)

    dispatch(
      adjustPromptCount({
        characterId: payload.characterId,
        projectId: payload.projectId,
        delta: 1,
      }),
    )

    return { characterId: payload.characterId, prompt: rowToPrompt(data) }
  },
)

/** Edit an existing prompt's type and/or fields */
export const updatePrompt = createAsyncThunk(
  'prompts/update',
  async (
    payload: {
      id: string
      characterId: string
      values: PromptFormValues
    },
    { rejectWithValue },
  ) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('prompts')
      .update({
        type: payload.values.type,
        fields: payload.values.fields,
        updated_at: new Date().toISOString(),
      })
      .eq('id', payload.id)
      .select()
      .single()

    if (error) return rejectWithValue(error.message)
    return { characterId: payload.characterId, prompt: rowToPrompt(data) }
  },
)

/** Delete a prompt */
export const deletePrompt = createAsyncThunk(
  'prompts/delete',
  async (
    {
      id,
      characterId,
      projectId,
    }: { id: string; characterId: string; projectId: string },
    { dispatch, rejectWithValue },
  ) => {
    const supabase = createClient()
    const { error } = await supabase.from('prompts').delete().eq('id', id)

    if (error) return rejectWithValue(error.message)

    dispatch(adjustPromptCount({ characterId, projectId, delta: -1 }))
    return { id, characterId }
  },
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const promptsSlice = createSlice({
  name: 'prompts',
  initialState,
  reducers: {
    hydrate(state, action: PayloadAction<Partial<PromptsState>>) {
      return { ...state, ...action.payload }
    },

    setActiveFilter(state, action: PayloadAction<PromptType | 'all'>) {
      state.activeFilter = action.payload
    },

    /** Clear prompts for a character when it's deleted */
    clearCharacterPrompts(state, action: PayloadAction<string>) {
      delete state.byCharacter[action.payload]
    },

    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // ── hydrateForCharacter (dispatched by PromptsHydrator) ──
    builder.addCase(
      'prompts/hydrateForCharacter',
      (state, action: { type: string; payload: { characterId: string; prompts: Prompt[] } }) => {
        state.byCharacter[action.payload.characterId] = action.payload.prompts
        state.status = 'succeeded'
      },
    )

    // ── fetchPrompts ──
    builder
      .addCase(fetchPrompts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchPrompts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.byCharacter[action.payload.characterId] = action.payload.prompts
      })
      .addCase(fetchPrompts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as string
      })

    // ── createPrompt ──
    builder
      .addCase(createPrompt.fulfilled, (state, action) => {
        const { characterId, prompt } = action.payload
        if (!state.byCharacter[characterId]) state.byCharacter[characterId] = []
        state.byCharacter[characterId].unshift(prompt)
      })
      .addCase(createPrompt.rejected, (state, action) => {
        state.error = action.payload as string
      })

    // ── updatePrompt ──
    builder
      .addCase(updatePrompt.fulfilled, (state, action) => {
        const { characterId, prompt } = action.payload
        const arr = state.byCharacter[characterId]
        if (!arr) return
        const idx = arr.findIndex((p) => p.id === prompt.id)
        if (idx !== -1) arr[idx] = prompt
      })
      .addCase(updatePrompt.rejected, (state, action) => {
        state.error = action.payload as string
      })

    // ── deletePrompt ──
    builder
      .addCase(deletePrompt.fulfilled, (state, action) => {
        const { id, characterId } = action.payload
        if (state.byCharacter[characterId]) {
          state.byCharacter[characterId] = state.byCharacter[characterId].filter(
            (p) => p.id !== id,
          )
        }
      })
      .addCase(deletePrompt.rejected, (state, action) => {
        state.error = action.payload as string
      })
  },
})

export const {
  hydrate,
  setActiveFilter,
  clearCharacterPrompts,
  clearError,
} = promptsSlice.actions

export default promptsSlice.reducer

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectPromptsByCharacter = (characterId: string) =>
  (state: { prompts: PromptsState }) =>
    state.prompts.byCharacter[characterId] ?? []

export const selectFilteredPrompts = (characterId: string) =>
  (state: { prompts: PromptsState }) => {
    const all = state.prompts.byCharacter[characterId] ?? []
    const filter = state.prompts.activeFilter
    return filter === 'all' ? all : all.filter((p) => p.type === filter)
  }

export const selectActiveFilter = (state: { prompts: PromptsState }) =>
  state.prompts.activeFilter

export const selectPromptsStatus = (state: { prompts: PromptsState }) =>
  state.prompts.status

export const selectPromptsError = (state: { prompts: PromptsState }) =>
  state.prompts.error