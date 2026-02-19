'use client'

/**
 * components/prompts/DeletePromptDialog.tsx
 *
 * Confirmation dialog before deleting a scene prompt.
 */

import { useState } from 'react'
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
import { deletePrompt } from '@/store/slices/promptsSlice'
import { PROMPT_TYPES } from '@/constants/promptTypes'

interface Props {
  characterId: string
  projectId: string
}

export default function DeletePromptDialog({ characterId, projectId }: Props) {
  const dispatch = useAppDispatch()
  const modal = useAppSelector(selectModal('deletePrompt'))
  const isOpen = modal.open
  const promptId = modal.editingId
  const [loading, setLoading] = useState(false)

  // Find the prompt label for the dialog message
  const prompt = useAppSelector((state) =>
    promptId
      ? (state.prompts.byCharacter[characterId] ?? []).find((p) => p.id === promptId)
      : undefined,
  )

  const typeLabel = prompt ? PROMPT_TYPES[prompt.type]?.label ?? prompt.type : 'prompt'

  function handleClose() {
    dispatch(closeModal('deletePrompt'))
  }

  async function handleConfirm() {
    if (!promptId) return
    setLoading(true)

    const result = await dispatch(
      deletePrompt({ id: promptId, characterId, projectId }),
    )

    if (deletePrompt.fulfilled.match(result)) {
      dispatch(addToast({ message: 'Prompt deleted', variant: 'info' }))
    } else {
      dispatch(addToast({ message: 'Failed to delete prompt', variant: 'error' }))
    }

    setLoading(false)
    handleClose()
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
              Delete Prompt
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription
            className="text-sm leading-relaxed pl-12"
            style={{ color: 'rgb(152 152 170)' }}
          >
            This{' '}
            <span className="font-semibold text-white">{typeLabel}</span> prompt
            will be permanently deleted. This cannot be undone.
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
            {loading ? 'Deleting…' : 'Delete Prompt'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}