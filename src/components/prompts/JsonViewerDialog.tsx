'use client'

/**
 * components/prompts/JsonViewerDialog.tsx
 *
 * Reusable dialog that shows a formatted JSON string
 * with a copy-to-clipboard button.
 *
 * Used by PromptCard for per-prompt JSON preview.
 */

import { Copy, Check } from 'lucide-react'
import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAppDispatch } from '@/store/hooks'
import { addToast } from '@/store/slices/uiSlice'
import { buildPromptOutputJson, toJsonString } from '@/lib/prompt-builder'
import { copyToClipboard } from '@/lib/utils'
import { PROMPT_TYPES } from '@/constants/promptTypes'
import type { Prompt } from '@/types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  prompt: Prompt
}

export default function JsonViewerDialog({ open, onOpenChange, prompt }: Props) {
  const dispatch = useAppDispatch()
  const [copied, setCopied] = useState(false)

  const jsonString = toJsonString(buildPromptOutputJson(prompt))
  const cfg = PROMPT_TYPES[prompt.type]

  async function handleCopy() {
    const ok = await copyToClipboard(jsonString)
    if (ok) {
      setCopied(true)
      dispatch(addToast({ message: '✓ Copied!' }))
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
        style={{
          background: 'rgb(17 17 24)',
          border: '1px solid rgb(28 28 44)',
        }}
      >
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <DialogTitle className="font-syne font-bold text-base">
                Prompt JSON
              </DialogTitle>
              <span className={`type-pill ${cfg.colorClass} font-syne font-semibold text-[0.65rem] px-2 py-0.5 rounded-full`}>
                {cfg.label}
              </span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-syne font-semibold transition-all duration-150 flex-shrink-0"
              style={{
                border: '1px solid rgb(0 229 204)',
                color: 'rgb(0 229 204)',
                background: 'transparent',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,229,204,0.08)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <div className="accent-line mt-3" />
        </DialogHeader>

        <div className="flex-1 overflow-y-auto mt-2">
          <pre
            className="font-mono text-[0.75rem] leading-relaxed p-4 rounded-xl"
            style={{
              background: 'rgb(9 9 14)',
              border: '1px solid rgb(28 28 44)',
              color: '#a8e6cf',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowX: 'auto',
            }}
          >
            {jsonString}
          </pre>
        </div>
      </DialogContent>
    </Dialog>
  )
}