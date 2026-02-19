'use client'

/**
 * components/prompts/PromptFormModal.tsx
 *
 * Modal for adding and editing scene prompts.
 * Reads open/editingId from Redux uiSlice.
 * Switches fields dynamically based on the selected prompt type.
 * Groups fields with a `group` key into a compact grid sub-section.
 */

import { useEffect, useState } from 'react'
import { Loader2, Save, Plus } from 'lucide-react'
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
import { selectModal, closeModal, addToast, selectDefaultPromptType } from '@/store/slices/uiSlice'
import { createPrompt, updatePrompt } from '@/store/slices/promptsSlice'
import { PROMPT_TYPES, PROMPT_TYPE_ORDER } from '@/constants/promptTypes'
import type { PromptType, PromptFieldConfig } from '@/types'

interface Props {
  characterId: string
  projectId: string
}

export default function PromptFormModal({ characterId, projectId }: Props) {
  const dispatch = useAppDispatch()
  const modal = useAppSelector(selectModal('prompt'))
  const defaultType = useAppSelector(selectDefaultPromptType)
  const isOpen = modal.open
  const editingId = modal.editingId
  const isEdit = !!editingId

  // Grab the prompt being edited from the store
  const editingPrompt = useAppSelector((state) =>
    editingId
      ? (state.prompts.byCharacter[characterId] ?? []).find((p) => p.id === editingId)
      : undefined,
  )

  const [type, setType] = useState<PromptType>('reference_sheet')
  const [fields, setFields] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Populate on open
  useEffect(() => {
    if (!isOpen) return
    if (isEdit && editingPrompt) {
      setType(editingPrompt.type)
      setFields(editingPrompt.fields)
    } else {
      setType(defaultType ?? 'reference_sheet')
      setFields({})
    }
    setError(null)
  }, [isOpen, isEdit, editingPrompt, defaultType])

  // Reset fields when type changes (create mode only)
  function handleTypeChange(newType: PromptType) {
    setType(newType)
    if (!isEdit) setFields({})
  }

  function setField(key: string, val: string) {
    setFields((prev) => ({ ...prev, [key]: val }))
  }

  function handleClose() {
    dispatch(closeModal('prompt'))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const hasAny = Object.values(fields).some((v) => v.trim())
    if (!hasAny) { setError('Fill in at least one field.'); return }

    setLoading(true)
    setError(null)

    // Strip empty strings
    const cleanFields = Object.fromEntries(
      Object.entries(fields).filter(([, v]) => v.trim()),
    )

    if (isEdit && editingId) {
      const result = await dispatch(
        updatePrompt({ id: editingId, characterId, values: { type, fields: cleanFields } }),
      )
      if (updatePrompt.rejected.match(result)) {
        setError(result.payload as string)
        setLoading(false)
        return
      }
      dispatch(addToast({ message: '✓ Prompt updated' }))
    } else {
      const result = await dispatch(
        createPrompt({ characterId, projectId, values: { type, fields: cleanFields } }),
      )
      if (createPrompt.rejected.match(result)) {
        setError(result.payload as string)
        setLoading(false)
        return
      }
      dispatch(addToast({ message: '✓ Prompt saved' }))
    }

    setLoading(false)
    handleClose()
  }

  const cfg = PROMPT_TYPES[type]

  // Split fields into grouped and ungrouped
  const grouped: Record<string, PromptFieldConfig[]> = {}
  const ungrouped: PromptFieldConfig[] = []
  cfg.fields.forEach((f) => {
    if (f.group) {
      if (!grouped[f.group]) grouped[f.group] = []
      grouped[f.group].push(f)
    } else {
      ungrouped.push(f)
    }
  })

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent
        className="sm:max-w-2xl max-h-[90vh] flex flex-col overflow-hidden p-0"
        style={{
          background: 'rgb(17 17 24)',
          border: '1px solid rgb(28 28 44)',
        }}
      >
        {/* ── Header ───────────────────────────────────────────────────────── */}
        <DialogHeader className="px-6 pt-6 pb-0 flex-shrink-0">
          <div className="flex items-center gap-2 mb-1">
            <DialogTitle className="font-syne font-bold text-base">
              {isEdit ? 'Edit Prompt' : 'Add Prompt'}
            </DialogTitle>
            <span
              className="font-mono text-[0.62rem] px-2 py-0.5 rounded"
              style={{ color: 'rgb(107 107 130)' }}
            >
              Empty fields are excluded from JSON output
            </span>
          </div>
          <div className="accent-line mt-2" />
        </DialogHeader>

        {/* ── Scrollable body ───────────────────────────────────────────────── */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-4 space-y-5"
        >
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

          {/* Type selector */}
          <div>
            <Label
              className="font-mono text-[0.68rem] uppercase tracking-wider block mb-2"
              style={{ color: 'rgb(107 107 130)' }}
            >
              Prompt Type *
            </Label>
            <div className="flex flex-wrap gap-2">
              {PROMPT_TYPE_ORDER.map((t) => {
                const tc = PROMPT_TYPES[t]
                const isActive = type === t
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleTypeChange(t)}
                    className="px-3 py-1.5 rounded-lg text-xs font-syne font-semibold border transition-all duration-150"
                    style={
                      isActive
                        ? { background: 'rgba(124,92,252,0.15)', borderColor: 'rgb(124 92 252)', color: 'rgb(124 92 252)' }
                        : { background: 'transparent', borderColor: 'rgb(37 37 53)', color: 'rgb(107 107 130)' }
                    }
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.borderColor = 'rgba(124,92,252,0.4)'
                        e.currentTarget.style.color = 'rgb(232 232 240)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.borderColor = 'rgb(37 37 53)'
                        e.currentTarget.style.color = 'rgb(107 107 130)'
                      }
                    }}
                  >
                    {tc.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Grouped fields */}
          {Object.entries(grouped).map(([groupKey, groupFields]) => (
            <div
              key={groupKey}
              className="rounded-lg p-4 space-y-3"
              style={{ background: 'rgb(9 9 14)', border: '1px solid rgb(28 28 44)' }}
            >
              <div
                className="font-mono text-[0.62rem] uppercase tracking-widest"
                style={{ color: 'rgb(124 92 252)' }}
              >
                {groupKey}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {groupFields.map((f) => (
                  <div key={f.key}>
                    <Label
                      className="font-mono text-[0.65rem] uppercase tracking-wider block mb-1.5"
                      style={{ color: 'rgb(107 107 130)' }}
                    >
                      {f.label}
                    </Label>
                    <Input
                      value={fields[f.key] ?? ''}
                      onChange={(e) => setField(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className="text-sm"
                      style={{ background: 'rgb(17 17 24)', borderColor: 'rgb(28 28 44)' }}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Ungrouped fields */}
          {ungrouped.map((f) => (
            <div key={f.key}>
              <Label
                className="font-mono text-[0.68rem] uppercase tracking-wider block mb-1.5"
                style={{ color: 'rgb(107 107 130)' }}
              >
                {f.label}
              </Label>
              {f.type === 'textarea' ? (
                <Textarea
                  value={fields[f.key] ?? ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  rows={f.rows ?? 3}
                  className="text-sm resize-y"
                  style={{ background: 'rgb(9 9 14)', borderColor: 'rgb(28 28 44)' }}
                />
              ) : (
                <Input
                  value={fields[f.key] ?? ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="text-sm"
                  style={{ background: 'rgb(9 9 14)', borderColor: 'rgb(28 28 44)' }}
                />
              )}
            </div>
          ))}
        </form>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <div
          className="flex justify-end gap-2 px-6 py-4 flex-shrink-0"
          style={{ borderTop: '1px solid rgb(28 28 44)' }}
        >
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
            onClick={handleSubmit}
            disabled={loading}
            className="font-syne font-semibold gap-2"
            style={{ background: 'rgb(124 92 252)' }}
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isEdit ? (
              <Save className="w-3.5 h-3.5" />
            ) : (
              <Plus className="w-3.5 h-3.5" />
            )}
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Save Prompt'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}