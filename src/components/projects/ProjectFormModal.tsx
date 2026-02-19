'use client'

/**
 * components/projects/ProjectFormModal.tsx
 *
 * Single modal that handles both Create and Edit project.
 * Mode is determined by whether uiSlice.modals.project.editingId is set.
 *
 * This component should be mounted once in the dashboard layout (or per page
 * that needs it). It reads open/editingId from Redux, so any component can
 * trigger it by dispatching openModal({ modal: 'project', editingId?: '...' }).
 */

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, FolderPlus, Save } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectModal, closeModal } from '@/store/slices/uiSlice'
import { selectProjectById, createProject, updateProject } from '@/store/slices/projectsSlice'
import { addToast } from '@/store/slices/uiSlice'
import type { ProjectFormValues } from '@/types'

export default function ProjectFormModal() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const modal = useAppSelector(selectModal('project'))
  const isOpen = modal.open
  const editingId = modal.editingId

  // If editingId is set, pull the existing project from the store
  const existingProject = useAppSelector(
    editingId ? selectProjectById(editingId) : () => null,
  )

  const isEdit = !!editingId
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Populate fields when editing
  useEffect(() => {
    if (isOpen && existingProject) {
      setName(existingProject.name)
      setDescription(existingProject.description)
    } else if (isOpen && !isEdit) {
      setName('')
      setDescription('')
    }
    setError(null)
  }, [isOpen, existingProject, isEdit])

  function handleClose() {
    dispatch(closeModal('project'))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('Project name is required.'); return }

    setLoading(true)
    setError(null)

    const values: ProjectFormValues = {
      name: name.trim(),
      description: description.trim(),
    }

    try {
      if (isEdit && editingId) {
        const result = await dispatch(updateProject({ id: editingId, values }))
        if (updateProject.rejected.match(result)) throw new Error(result.payload as string)
        dispatch(addToast({ message: '✓ Project updated' }))
      } else {
        const result = await dispatch(createProject(values))
        if (createProject.rejected.match(result)) throw new Error(result.payload as string)
        // Navigate to the new project
        const newProject = result.payload as { id: string }
        router.push(`/projects/${newProject.id}`)
        dispatch(addToast({ message: '✓ Project created' }))
      }
      handleClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent
        className="sm:max-w-md"
        style={{
          background: 'rgb(17 17 24)',
          border: '1px solid rgb(28 28 44)',
        }}
      >
        <DialogHeader>
          <DialogTitle className="font-syne font-bold text-lg">
            {isEdit ? 'Edit Project' : 'Create New Project'}
          </DialogTitle>
        </DialogHeader>

        {/* Accent line */}
        <div className="accent-line -mt-1 mb-1" />

        <form onSubmit={handleSubmit} className="space-y-4 mt-1">
          {/* Error */}
          {error && (
            <div
              className="rounded-lg px-3 py-2.5 text-sm"
              style={{
                background: 'rgba(255,77,109,0.08)',
                border: '1px solid rgba(255,77,109,0.3)',
                color: 'rgb(255 77 109)',
              }}
            >
              {error}
            </div>
          )}

          {/* Name */}
          <div className="space-y-1.5">
            <Label
              htmlFor="proj-name"
              className="font-mono text-[0.7rem] uppercase tracking-wider"
              style={{ color: 'rgb(107 107 130)' }}
            >
              Project Name *
            </Label>
            <Input
              id="proj-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Short Film — Episode 1"
              autoFocus
              style={{
                background: 'rgb(9 9 14)',
                borderColor: 'rgb(28 28 44)',
              }}
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label
              htmlFor="proj-desc"
              className="font-mono text-[0.7rem] uppercase tracking-wider"
              style={{ color: 'rgb(107 107 130)' }}
            >
              Description
            </Label>
            <Textarea
              id="proj-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this project..."
              rows={3}
              style={{
                background: 'rgb(9 9 14)',
                borderColor: 'rgb(28 28 44)',
              }}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              onClick={handleClose}
              disabled={loading}
              style={{ color: 'rgb(107 107 130)' }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="font-syne font-semibold gap-2"
              style={{ background: 'rgb(124 92 252)' }}
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isEdit ? (
                <Save className="w-3.5 h-3.5" />
              ) : (
                <FolderPlus className="w-3.5 h-3.5" />
              )}
              {loading
                ? isEdit ? 'Saving…' : 'Creating…'
                : isEdit ? 'Save Changes' : 'Create Project'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}