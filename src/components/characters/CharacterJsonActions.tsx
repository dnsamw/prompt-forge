'use client'

/**
 * components/characters/CharacterJsonActions.tsx
 *
 * "View JSON" and "Copy Character Prompt" buttons on the character page.
 * Opens the JSON viewer dialog or copies directly to clipboard.
 */

import { useState } from 'react'
import { Copy, Code2, Check } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAppDispatch } from '@/store/hooks'
import { addToast } from '@/store/slices/uiSlice'
import { buildCharacterPromptJson, toJsonString } from '@/lib/prompt-builder'
import { copyToClipboard } from '@/lib/utils'
import type { Character } from '@/types'

interface Props {
  character: Character
}

export default function CharacterJsonActions({ character }: Props) {
  const dispatch = useAppDispatch()
  const [viewerOpen, setViewerOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const jsonString = toJsonString(buildCharacterPromptJson(character))

  async function handleCopy() {
    const ok = await copyToClipboard(jsonString)
    if (ok) {
      setCopied(true)
      dispatch(addToast({ message: '✓ Character prompt copied!' }))
      setTimeout(() => setCopied(false), 2000)
    } else {
      dispatch(addToast({ message: 'Copy failed — please try manually.', variant: 'error' }))
    }
  }

  async function handleCopyFromViewer() {
    const ok = await copyToClipboard(jsonString)
    if (ok) dispatch(addToast({ message: '✓ Copied!' }))
  }

  return (
    <>
      <div className="flex gap-2 flex-wrap">
        {/* View JSON */}
        <button
          onClick={() => setViewerOpen(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-syne font-semibold transition-all duration-150"
          style={{
            background: 'transparent',
            border: '1px solid rgb(0 229 204)',
            color: 'rgb(0 229 204)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0,229,204,0.08)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent'
          }}
        >
          <Code2 className="w-3.5 h-3.5" />
          View JSON
        </button>

        {/* Copy prompt */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-syne font-semibold transition-all duration-150"
          style={{
            background: 'transparent',
            border: '1px solid rgb(0 229 204)',
            color: 'rgb(0 229 204)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(0,229,204,0.08)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent'
          }}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          {copied ? 'Copied!' : 'Copy Character Prompt'}
        </button>
      </div>

      {/* JSON Viewer Dialog */}
      <Dialog open={viewerOpen} onOpenChange={setViewerOpen}>
        <DialogContent
          className="sm:max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
          style={{
            background: 'rgb(17 17 24)',
            border: '1px solid rgb(28 28 44)',
          }}
        >
          <DialogHeader>
            <div className="flex items-center justify-between gap-3">
              <DialogTitle className="font-syne font-bold text-base">
                Character Prompt JSON
              </DialogTitle>
              <button
                onClick={handleCopyFromViewer}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-syne font-semibold transition-all duration-150 flex-shrink-0"
                style={{
                  border: '1px solid rgb(0 229 204)',
                  color: 'rgb(0 229 204)',
                  background: 'transparent',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,229,204,0.08)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
              >
                <Copy className="w-3 h-3" />
                Copy
              </button>
            </div>
            <div className="accent-line mt-2" />
          </DialogHeader>

          <div className="flex-1 overflow-y-auto mt-2">
            <pre
              className="font-mono text-[0.76rem] leading-relaxed p-4 rounded-xl overflow-x-auto"
              style={{
                background: 'rgb(9 9 14)',
                border: '1px solid rgb(28 28 44)',
                color: '#a8e6cf',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {jsonString}
            </pre>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}