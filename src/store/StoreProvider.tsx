'use client'

/**
 * store/StoreProvider.tsx
 *
 * Client component that creates the Redux store once on mount and provides
 * it to the entire component tree via the React-Redux Provider.
 *
 * Place this in the dashboard layout (not the root layout) so the store
 * is only active for authenticated pages and not the auth pages.
 *
 * The optional `initialState` prop lets server components pass pre-fetched
 * data to hydrate the store on first render, avoiding a client-side fetch
 * waterfall.
 *
 * Usage (in dashboard layout.tsx):
 *   <StoreProvider>
 *     {children}
 *   </StoreProvider>
 */

import { useRef } from 'react'
import { Provider } from 'react-redux'
import { makeStore, type AppStore } from './index'
import type { RootState } from './index'

interface StoreProviderProps {
  children: React.ReactNode
  /**
   * Optional partial initial state to hydrate the store with server-fetched data.
   * Pass only the slices you have data for — the rest use their own defaults.
   */
  initialState?: Partial<RootState>
}

export default function StoreProvider({ children, initialState }: StoreProviderProps) {
  const storeRef = useRef<AppStore | null>(null)

  // Create the store exactly once per browser session
  if (!storeRef.current) {
    storeRef.current = makeStore()

    // Hydrate with server-fetched data if provided
    if (initialState) {
      // Dispatch hydration actions for each slice that has initial data
      const store = storeRef.current
      const state = initialState

      if (state.projects) {
        store.dispatch({ type: 'projects/hydrate', payload: state.projects })
      }
      if (state.characters) {
        store.dispatch({ type: 'characters/hydrate', payload: state.characters })
      }
      if (state.prompts) {
        store.dispatch({ type: 'prompts/hydrate', payload: state.prompts })
      }
    }
  }

  return <Provider store={storeRef.current}>{children}</Provider>
}
