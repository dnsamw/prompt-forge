'use client'

/**
 * components/characters/DeleteCharacterDialog.tsx
 *
 * Confirmation dialog before deleting a character.
 * After deletion, navigates back to the project page.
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
import { deleteCharacter, selectCharacterById } from '@/store/slices/charactersSlice'

interface Props {
  projectId: string
}

export default function DeleteCharacterDialog({ projectId }: Props) {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const modal = useAppSelector(selectModal('deleteCharacter'))
  const isOpen = modal.open
  const characterId = modal.editingId

  const character = useAppSelector(
    characterId ? selectCharacterById(characterId) : () => null,
  )
  const [loading, setLoading] = useState(false)

  function handleClose() {
    dispatch(closeModal('deleteCharacter'))
  }

  async function handleConfirm() {
    if (!characterId) return
    setLoading(true)

    const result = await dispatch(deleteCharacter({ id: characterId, projectId }))

    if (deleteCharacter.fulfilled.match(result)) {
      dispatch(addToast({ message: 'Character deleted', variant: 'info' }))
      handleClose()
      router.push(`/projects/${projectId}`)
    } else {
      dispatch(addToast({ message: 'Failed to delete character', variant: 'error' }))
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
              Delete Character
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription
            className="text-sm leading-relaxed pl-12"
            style={{ color: 'rgb(152 152 170)' }}
          >
            <span className="font-semibold text-white">
              &ldquo;{character?.name ?? 'This character'}&rdquo;
            </span>{' '}
            and all their scene prompts will be permanently deleted. This cannot
            be undone.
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
            {loading ? 'Deleting…' : 'Delete Character'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}