'use client'

/**
 * components/characters/CharacterPortrait.tsx
 *
 * Character portrait section on the character page.
 * Shows the uploaded image or an upload zone.
 * Handles upload to Supabase Storage and updates the character record.
 */

import { useRef, useState } from 'react'
import Image from 'next/image'
import { ImagePlus, X, Loader2, Upload } from 'lucide-react'
import { useAppDispatch } from '@/store/hooks'
import { updateCharacterImage } from '@/store/slices/charactersSlice'
import { addToast } from '@/store/slices/uiSlice'
import { createClient } from '@/lib/supabase/client'
import { buildImageStoragePath, getFileExtension } from '@/lib/utils'
import type { Character } from '@/types'

interface Props {
  character: Character
}

const ACCEPTED = 'image/jpeg,image/png,image/webp'
const MAX_MB = 5

export default function CharacterPortrait({ character }: Props) {
  const dispatch = useAppDispatch()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  async function handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      dispatch(addToast({ message: 'Please upload an image file.', variant: 'error' }))
      return
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      dispatch(addToast({ message: `Image must be under ${MAX_MB}MB.`, variant: 'error' }))
      return
    }

    setUploading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setUploading(false); return }

    const ext = getFileExtension(file)
    const path = buildImageStoragePath(user.id, character.id, `portrait.${ext}`)

    const { error: uploadError } = await supabase.storage
      .from('character-images')
      .upload(path, file, { upsert: true })

    if (uploadError) {
      dispatch(addToast({ message: 'Upload failed: ' + uploadError.message, variant: 'error' }))
      setUploading(false)
      return
    }

    const { data: urlData } = supabase.storage
      .from('character-images')
      .getPublicUrl(path)

    // Add cache-buster so Next/Image doesn't serve the old image
    const imageUrl = `${urlData.publicUrl}?t=${Date.now()}`

    await dispatch(
      updateCharacterImage({
        id: character.id,
        projectId: character.projectId,
        imageUrl,
      }),
    )

    dispatch(addToast({ message: '✓ Portrait uploaded' }))
    setUploading(false)
  }

  async function handleRemove() {
    setUploading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      // Try to remove from storage (best-effort — don't block on error)
      await supabase.storage
        .from('character-images')
        .remove([`${user.id}/${character.id}/portrait.jpg`,
                  `${user.id}/${character.id}/portrait.png`,
                  `${user.id}/${character.id}/portrait.webp`])
    }
    await dispatch(
      updateCharacterImage({
        id: character.id,
        projectId: character.projectId,
        imageUrl: null,
      }),
    )
    dispatch(addToast({ message: 'Portrait removed', variant: 'info' }))
    setUploading(false)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const hasImage = !!character.imageUrl

  return (
    <div className="flex-shrink-0 w-full sm:w-48">
      {hasImage ? (
        /* ── Image display ─────────────────────────────────────────────────── */
        <div className="relative group">
          <Image
            src={character.imageUrl!}
            alt={character.name}
            width={192}
            height={240}
            className="w-full rounded-xl object-cover"
            style={{
              height: '240px',
              border: '1px solid rgb(28 28 44)',
            }}
          />
          {/* Remove overlay */}
          <button
            onClick={handleRemove}
            disabled={uploading}
            className="absolute top-2 right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150"
            style={{
              background: 'rgba(0,0,0,0.7)',
              border: '1px solid rgba(255,77,109,0.4)',
              color: 'rgb(255 77 109)',
            }}
            title="Remove image"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <X className="w-3.5 h-3.5" />
            )}
          </button>
          {/* Replace button */}
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="absolute bottom-2 right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-150"
            style={{
              background: 'rgba(0,0,0,0.7)',
              border: '1px solid rgba(124,92,252,0.4)',
              color: 'rgb(124 92 252)',
            }}
            title="Replace image"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        /* ── Upload zone ───────────────────────────────────────────────────── */
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className="w-full rounded-xl flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-150"
          style={{
            height: '240px',
            border: `2px dashed ${dragOver ? 'rgb(124 92 252)' : 'rgb(37 37 53)'}`,
            background: dragOver ? 'rgba(124,92,252,0.06)' : 'transparent',
          }}
          onMouseEnter={(e) => {
            if (!dragOver) e.currentTarget.style.borderColor = 'rgba(124,92,252,0.5)'
          }}
          onMouseLeave={(e) => {
            if (!dragOver) e.currentTarget.style.borderColor = 'rgb(37 37 53)'
          }}
        >
          {uploading ? (
            <Loader2 className="w-8 h-8 animate-spin" style={{ color: 'rgb(124 92 252)' }} />
          ) : (
            <>
              <ImagePlus className="w-8 h-8" style={{ color: 'rgba(124,92,252,0.5)' }} />
              <div className="text-center px-4">
                <p className="text-xs font-medium mb-0.5">Upload portrait</p>
                <p className="font-mono text-[0.6rem]" style={{ color: 'rgb(107 107 130)' }}>
                  JPG · PNG · WEBP · max {MAX_MB}MB
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ''   // reset so same file can be re-selected
        }}
      />

      {/* Upload button when no image */}
      {!hasImage && !uploading && (
        <button
          onClick={() => inputRef.current?.click()}
          className="mt-2 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition-colors duration-150"
          style={{
            border: '1px solid rgb(28 28 44)',
            color: 'rgb(107 107 130)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(124,92,252,0.4)'
            e.currentTarget.style.color = 'rgb(124 92 252)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgb(28 28 44)'
            e.currentTarget.style.color = 'rgb(107 107 130)'
          }}
        >
          <Upload className="w-3 h-3" />
          Upload Image
        </button>
      )}
    </div>
  )
}