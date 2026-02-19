/**
 * store/slices/uiSlice.ts
 *
 * Pure UI state that doesn't belong in the server / database layer:
 *  - Sidebar open/close on mobile
 *  - Which modals are open and what they're editing
 *  - Global toast/notification queue
 *
 * No async thunks here — this slice is synchronous only.
 */

import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { PromptType } from '@/types'

// ─── Modal state helpers ───────────────────────────────────────────────────────

interface ModalState {
  open: boolean
  /** If set, the modal is in "edit" mode for this ID */
  editingId: string | null
}

function closedModal(): ModalState {
  return { open: false, editingId: null }
}

// ─── Toast ────────────────────────────────────────────────────────────────────

export type ToastVariant = 'success' | 'error' | 'info'

export interface ToastMessage {
  id: string
  message: string
  variant: ToastVariant
}

// ─── State ────────────────────────────────────────────────────────────────────

interface UiState {
  sidebarOpen: boolean

  modals: {
    project: ModalState          // create / edit project
    character: ModalState        // create character
    prompt: ModalState           // add / edit prompt (editingId = promptId)
    deleteProject: ModalState    // confirm delete project
    deleteCharacter: ModalState  // confirm delete character
    deletePrompt: ModalState     // confirm delete prompt
    jsonViewer: ModalState       // JSON preview (editingId = promptId | charId)
  }

  /** Pre-fills the prompt type selector when opening the add-prompt modal */
  defaultPromptType: PromptType | null

  toasts: ToastMessage[]
}

const initialState: UiState = {
  sidebarOpen: false,
  modals: {
    project: closedModal(),
    character: closedModal(),
    prompt: closedModal(),
    deleteProject: closedModal(),
    deleteCharacter: closedModal(),
    deletePrompt: closedModal(),
    jsonViewer: closedModal(),
  },
  defaultPromptType: null,
  toasts: [],
}

type ModalKey = keyof UiState['modals']

// ─── Slice ────────────────────────────────────────────────────────────────────

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // ── Sidebar ──────────────────────────────────────────────────────────────
    openSidebar(state) {
      state.sidebarOpen = true
    },
    closeSidebar(state) {
      state.sidebarOpen = false
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen
    },

    // ── Modals ────────────────────────────────────────────────────────────────
    openModal(
      state,
      action: PayloadAction<{ modal: ModalKey; editingId?: string }>,
    ) {
      const { modal, editingId = null } = action.payload
      state.modals[modal] = { open: true, editingId }
    },
    closeModal(state, action: PayloadAction<ModalKey>) {
      state.modals[action.payload] = closedModal()
    },
    closeAllModals(state) {
      Object.keys(state.modals).forEach((key) => {
        state.modals[key as ModalKey] = closedModal()
      })
    },

    // ── Prompt type pre-fill ──────────────────────────────────────────────────
    setDefaultPromptType(state, action: PayloadAction<PromptType | null>) {
      state.defaultPromptType = action.payload
    },

    // ── Toasts ───────────────────────────────────────────────────────────────
    addToast(
      state,
      action: PayloadAction<{ message: string; variant?: ToastVariant }>,
    ) {
      const { message, variant = 'success' } = action.payload
      state.toasts.push({
        id: `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        message,
        variant,
      })
    },
    removeToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload)
    },
    clearToasts(state) {
      state.toasts = []
    },
  },
})

export const {
  openSidebar,
  closeSidebar,
  toggleSidebar,
  openModal,
  closeModal,
  closeAllModals,
  setDefaultPromptType,
  addToast,
  removeToast,
  clearToasts,
} = uiSlice.actions

export default uiSlice.reducer

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectSidebarOpen = (state: { ui: UiState }) =>
  state.ui.sidebarOpen

export const selectModal = (modal: ModalKey) =>
  (state: { ui: UiState }) => state.ui.modals[modal]

export const selectDefaultPromptType = (state: { ui: UiState }) =>
  state.ui.defaultPromptType

export const selectToasts = (state: { ui: UiState }) =>
  state.ui.toasts