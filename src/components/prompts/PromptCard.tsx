'use client'

/**
 * components/prompts/PromptCard.tsx
 *
 * Renders a single prompt entry in the character's prompt library.
 *
 * Shows:
 *  - Type pill (colored by prompt type)
 *  - Key metadata badges (outfit ID, location, target model)
 *  - Preview text snippet
 *  - Action buttons: Copy, View JSON, Edit, Delete
 */

import { useState } from 'react'
import { Copy, Code2, Pencil, Trash2, Check } from 'lucide-react'
import { useAppDispatch } from '@/store/hooks'
import { openModal, addToast } from '@/store/slices/uiSlice'
import { buildPromptOutputString } from '@/lib/prompt-builder'
import { getPromptPreview } from '@/lib/prompt-builder'
import { copyToClipboard, formatRelativeTime } from '@/lib/utils'
import { PROMPT_TYPES } from '@/constants/promptTypes'
import type { Prompt } from '@/types'
import JsonViewerDialog from './JsonViewerDialog'

interface Props {
  prompt: Prompt
  characterId: string
}

export default function PromptCard({ prompt, characterId }: Props) {
  const dispatch = useAppDispatch()
  const [copied, setCopied] = useState(false)
  const [jsonOpen, setJsonOpen] = useState(false)

  const cfg = PROMPT_TYPES[prompt.type]
  const preview = getPromptPreview(prompt, 220)

  async function handleCopy() {
    const str = buildPromptOutputString(prompt)
    const ok = await copyToClipboard(str)
    if (ok) {
      setCopied(true)
      dispatch(addToast({ message: '✓ Prompt copied!' }))
      setTimeout(() => setCopied(false), 2000)
    } else {
      dispatch(addToast({ message: 'Copy failed.', variant: 'error' }))
    }
  }

  function handleEdit() {
    dispatch(openModal({ modal: 'prompt', editingId: prompt.id }))
  }

  function handleDelete() {
    dispatch(openModal({ modal: 'deletePrompt', editingId: prompt.id }))
  }

  // Shared icon button style
  function iconBtn(color: string, hoverBg: string) {
    return {
      base: 'p-2 rounded-lg border transition-all duration-150 flex items-center justify-center',
      style: { borderColor: 'rgb(28 28 44)', background: 'transparent', color: 'rgb(107 107 130)' },
      onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => {
        e.currentTarget.style.color = color
        e.currentTarget.style.background = hoverBg
        e.currentTarget.style.borderColor = color + '55'
      },
      onMouseLeave: (e: React.MouseEvent<HTMLButtonElement>) => {
        e.currentTarget.style.color = 'rgb(107 107 130)'
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.borderColor = 'rgb(28 28 44)'
      },
    }
  }

  const copyBtn = iconBtn('rgb(0 229 204)', 'rgba(0,229,204,0.08)')
  const viewBtn = iconBtn('rgb(124 92 252)', 'rgba(124,92,252,0.08)')
  const editBtn = iconBtn('rgb(232 232 240)', 'rgba(255,255,255,0.05)')
  const delBtn  = iconBtn('rgb(255 77 109)',  'rgba(255,77,109,0.08)')

  return (
    <>
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: 'rgb(21 21 31)',
          border: '1px solid rgb(37 37 53)',
        }}
      >
        {/* ── Card header ───────────────────────────────────────────────────── */}
        <div
          className="flex items-center justify-between gap-3 px-4 py-3 flex-wrap"
          style={{ borderBottom: '1px solid rgb(28 28 44)' }}
        >
          {/* Left: type pill + metadata badges */}
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            {/* Type pill */}
            <span
              className={`type-pill ${cfg.colorClass} font-syne font-semibold text-[0.68rem] px-2.5 py-1 rounded-full flex items-center gap-1.5`}
            >
              {cfg.label}
            </span>

            {/* Outfit ID */}
            {prompt.fields.outfit_id && (
              <span
                className="font-mono text-[0.62rem] px-1.5 py-0.5 rounded truncate max-w-[120px]"
                style={{
                  background: 'rgba(124,92,252,0.1)',
                  color: 'rgb(124 92 252)',
                  border: '1px solid rgba(124,92,252,0.22)',
                }}
              >
                {prompt.fields.outfit_id}
              </span>
            )}

            {/* Location */}
            {prompt.fields.location && (
              <span
                className="font-mono text-[0.62rem] px-1.5 py-0.5 rounded truncate max-w-[160px]"
                style={{
                  background: 'rgba(0,229,204,0.08)',
                  color: 'rgb(0 229 204)',
                  border: '1px solid rgba(0,229,204,0.2)',
                }}
              >
                {prompt.fields.location}
              </span>
            )}

            {/* Target model */}
            {prompt.fields.target_model && (
              <span
                className="font-mono text-[0.62rem] px-1.5 py-0.5 rounded truncate max-w-[120px]"
                style={{ color: 'rgb(107 107 130)' }}
              >
                {prompt.fields.target_model}
              </span>
            )}

            {/* Date */}
            <span
              className="font-mono text-[0.6rem]"
              style={{ color: 'rgb(107 107 130)' }}
            >
              {formatRelativeTime(prompt.createdAt)}
            </span>
          </div>

          {/* Right: action buttons */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={handleCopy}
              title="Copy prompt JSON"
              className={copyBtn.base}
              style={copyBtn.style}
              onMouseEnter={copyBtn.onMouseEnter}
              onMouseLeave={copyBtn.onMouseLeave}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setJsonOpen(true)}
              title="View JSON"
              className={viewBtn.base}
              style={viewBtn.style}
              onMouseEnter={viewBtn.onMouseEnter}
              onMouseLeave={viewBtn.onMouseLeave}
            >
              <Code2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleEdit}
              title="Edit prompt"
              className={editBtn.base}
              style={editBtn.style}
              onMouseEnter={editBtn.onMouseEnter}
              onMouseLeave={editBtn.onMouseLeave}
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDelete}
              title="Delete prompt"
              className={delBtn.base}
              style={delBtn.style}
              onMouseEnter={delBtn.onMouseEnter}
              onMouseLeave={delBtn.onMouseLeave}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ── Preview text ──────────────────────────────────────────────────── */}
        {preview && (
          <div className="px-4 py-3">
            <p
              className="text-[0.8rem] leading-relaxed"
              style={{ color: 'rgb(152 152 170)' }}
            >
              {preview}
            </p>
          </div>
        )}
      </div>

      {/* JSON viewer — local to this card */}
      <JsonViewerDialog
        open={jsonOpen}
        onOpenChange={setJsonOpen}
        prompt={prompt}
      />
    </>
  )
}