'use client'

/**
 * components/projects/DeleteProjectDialog.tsx
 *
 * Confirmation dialog before deleting a project.
 * Reads the project to delete from uiSlice.modals.deleteProject.editingId.
 * On confirm, dispatches deleteProject thunk and navigates away.
 */

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, TriangleAlert } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectModal, closeModal, addToast } from '@/store/slices/uiSlice'
import {
  selectProjectById,
  deleteProject,
  selectAllProjects,
} from '@/store/slices/projectsSlice'

export default function DeleteProjectDialog() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const modal = useAppSelector(selectModal('deleteProject'))
  const isOpen = modal.open
  const projectId = modal.editingId

  const project = useAppSelector(
    projectId ? selectProjectById(projectId) : () => null,
  )
  const allProjects = useAppSelector(selectAllProjects)
  const [loading, setLoading] = useState(false)

  function handleClose() {
    dispatch(closeModal('deleteProject'))
  }

  async function handleConfirm() {
    if (!projectId) return
    setLoading(true)

    const result = await dispatch(deleteProject(projectId))

    if (deleteProject.fulfilled.match(result)) {
      dispatch(addToast({ message: 'Project deleted', variant: 'info' }))
      handleClose()

      // Navigate to another project or dashboard
      const remaining = allProjects.filter((p) => p.id !== projectId)
      router.push(remaining.length > 0 ? `/projects/${remaining[0].id}` : '/dashboard')
    } else {
      dispatch(addToast({ message: 'Failed to delete project', variant: 'error' }))
    }

    setLoading(false)
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={(o) => !o && handleClose()}>
      <AlertDialogContent
        style={{
          background: 'rgb(17 17 24)',
          border: '1px solid rgb(28 28 44)',
          maxWidth: '420px',
        }}
      >
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: 'rgba(255,77,109,0.12)',
                border: '1px solid rgba(255,77,109,0.3)',
              }}
            >
              <TriangleAlert className="w-4 h-4" style={{ color: 'rgb(255 77 109)' }} />
            </div>
            <AlertDialogTitle className="font-syne font-bold text-base">
              Delete Project
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription
            className="text-sm leading-relaxed pl-12"
            style={{ color: 'rgb(152 152 170)' }}
          >
            <span className="font-semibold text-white">&ldquo;{project?.name}&rdquo;</span>{' '}
            and all its characters and prompts will be permanently deleted. This
            cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-2">
          <AlertDialogCancel
            onClick={handleClose}
            style={{
              background: 'transparent',
              border: '1px solid rgb(28 28 44)',
              color: 'rgb(107 107 130)',
            }}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={loading}
            className="gap-2 font-syne font-semibold"
            style={{
              background: 'rgba(255,77,109,0.12)',
              border: '1px solid rgba(255,77,109,0.4)',
              color: 'rgb(255 77 109)',
            }}
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {loading ? 'Deleting…' : 'Delete Project'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}