/**
 * store/index.ts
 *
 * Configures the Redux store using Redux Toolkit.
 *
 * We use the factory pattern (makeStore) instead of a singleton so that
 * each Next.js server request gets its own store instance — preventing
 * state from leaking between requests.
 *
 * The client-side StoreProvider creates the store once on mount and
 * keeps the same instance for the lifetime of the browser session.
 */

import { configureStore } from '@reduxjs/toolkit'
import projectsReducer from './slices/projectsSlice'
import charactersReducer from './slices/charactersSlice'
import promptsReducer from './slices/promptsSlice'
import uiReducer from './slices/uiSlice'

export function makeStore() {
  return configureStore({
    reducer: {
      projects: projectsReducer,
      characters: charactersReducer,
      prompts: promptsReducer,
      ui: uiReducer,
    },
  })
}

// Infer types from the store factory
export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
