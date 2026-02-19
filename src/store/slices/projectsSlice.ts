/**
 * store/slices/projectsSlice.ts
 *
 * Manages the list of projects for the current user.
 *
 * Pattern:
 *  - Server Components fetch data from Supabase and pass it as props.
 *  - The dashboard layout hydrates the store via StoreProvider's initialState.
 *  - Client components that mutate data (create/update/delete) call the
 *    async thunks here, which talk to Supabase directly via the browser client
 *    and update the store optimistically or on success.
 */

import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from '@reduxjs/toolkit'
import type { Project, ProjectFormValues } from '@/types'
import { rowToProject } from '@/types'
import { createClient } from '@/lib/supabase/client'

// ─── State shape ──────────────────────────────────────────────────────────────

interface ProjectsState {
  items: Project[]
  /** The project currently open in the main view */
  activeProjectId: string | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: ProjectsState = {
  items: [],
  activeProjectId: null,
  status: 'idle',
  error: null,
}

// ─── Async thunks ─────────────────────────────────────────────────────────────

/** Fetch all projects for the authenticated user */
export const fetchProjects = createAsyncThunk(
  'projects/fetchAll',
  async (_, { rejectWithValue }) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return rejectWithValue(error.message)
    return data.map(rowToProject)
  },
)

/** Create a new project */
export const createProject = createAsyncThunk(
  'projects/create',
  async (values: ProjectFormValues, { rejectWithValue }) => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return rejectWithValue('Not authenticated')

    const { data, error } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        name: values.name,
        description: values.description || null,
      })
      .select()
      .single()

    if (error) return rejectWithValue(error.message)
    return rowToProject(data)
  },
)

/** Update an existing project's name / description */
export const updateProject = createAsyncThunk(
  'projects/update',
  async (
    { id, values }: { id: string; values: ProjectFormValues },
    { rejectWithValue },
  ) => {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('projects')
      .update({
        name: values.name,
        description: values.description || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) return rejectWithValue(error.message)
    return rowToProject(data)
  },
)

/** Delete a project and all its children (handled by DB cascade) */
export const deleteProject = createAsyncThunk(
  'projects/delete',
  async (id: string, { rejectWithValue }) => {
    const supabase = createClient()
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id)

    if (error) return rejectWithValue(error.message)
    return id
  },
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    /** Called by StoreProvider to hydrate from server-fetched data */
    hydrate(state, action: PayloadAction<Partial<ProjectsState>>) {
      return { ...state, ...action.payload }
    },

    setActiveProject(state, action: PayloadAction<string | null>) {
      state.activeProjectId = action.payload
    },

    /** Increment/decrement character count locally without a refetch */
    adjustCharacterCount(
      state,
      action: PayloadAction<{ projectId: string; delta: number }>,
    ) {
      const project = state.items.find((p) => p.id === action.payload.projectId)
      if (project) {
        project.characterCount = (project.characterCount ?? 0) + action.payload.delta
      }
    },

    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // ── fetchProjects ──
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload as string
      })

    // ── createProject ──
    builder
      .addCase(createProject.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
        state.activeProjectId = action.payload.id
      })
      .addCase(createProject.rejected, (state, action) => {
        state.error = action.payload as string
      })

    // ── updateProject ──
    builder
      .addCase(updateProject.fulfilled, (state, action) => {
        const idx = state.items.findIndex((p) => p.id === action.payload.id)
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.error = action.payload as string
      })

    // ── deleteProject ──
    builder
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload)
        if (state.activeProjectId === action.payload) {
          state.activeProjectId = state.items[0]?.id ?? null
        }
      })
      .addCase(deleteProject.rejected, (state, action) => {
        state.error = action.payload as string
      })
  },
})

export const {
  hydrate,
  setActiveProject,
  adjustCharacterCount,
  clearError,
} = projectsSlice.actions

export default projectsSlice.reducer

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectAllProjects = (state: { projects: ProjectsState }) =>
  state.projects.items

export const selectActiveProject = (state: { projects: ProjectsState }) =>
  state.projects.items.find((p) => p.id === state.projects.activeProjectId) ?? null

export const selectProjectById = (id: string) =>
  (state: { projects: ProjectsState }) =>
    state.projects.items.find((p) => p.id === id) ?? null

export const selectProjectsStatus = (state: { projects: ProjectsState }) =>
  state.projects.status

export const selectProjectsError = (state: { projects: ProjectsState }) =>
  state.projects.error