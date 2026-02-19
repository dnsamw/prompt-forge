/**
 * store/hooks.ts
 *
 * Pre-typed versions of useDispatch and useSelector.
 * Always import these instead of the plain hooks from react-redux
 * so you get full TypeScript inference throughout the app.
 *
 * Usage:
 *   import { useAppDispatch, useAppSelector } from '@/store/hooks'
 *
 *   const dispatch = useAppDispatch()
 *   const projects = useAppSelector((state) => state.projects.items)
 */

import { useDispatch, useSelector, useStore } from 'react-redux'
import type { AppDispatch, AppStore, RootState } from './index'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
export const useAppStore = useStore.withTypes<AppStore>()
