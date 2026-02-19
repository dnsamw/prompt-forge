'use client'

/**
 * components/characters/CharacterFormModal.tsx
 *
 * The character creation modal — a multi-category dynamic form builder.
 * Categories are collapsible, fields can be added per category, and
 * entirely new custom categories can be added.
 *
 * On save: dispatches createCharacter thunk with the filled data + schema snapshot.
 */

import { useState, useCallback } from 'react'
import { Loader2, Plus, ChevronDown, ChevronRight, UserRound } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectModal, closeModal, addToast } from '@/store/slices/uiSlice'
import { createCharacter } from '@/store/slices/charactersSlice'
import { getDefaultSchema } from '@/constants/characterSchema'
import { labelToKey, deepClone } from '@/lib/utils'
import type { CharacterCategorySchema } from '@/types'

interface Props {
  projectId: string
}

export default function CharacterFormModal({ projectId }: Props) {
  const dispatch = useAppDispatch()
  const modal = useAppSelector(selectModal('character'))
  const isOpen = modal.open

  // Working schema (categories + fields) — reset each time modal opens
  const [schema, setSchema] = useState<CharacterCategorySchema[]>(getDefaultSchema)
  // Flat values map: "categoryKey.fieldKey" → string
  const [values, setValues] = useState<Record<string, string>>({})
  // Which categories are collapsed
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleOpen(open: boolean) {
    if (!open) {
      dispatch(closeModal('character'))
      // Reset on close
      setTimeout(() => {
        setSchema(getDefaultSchema())
        setValues({})
        setCollapsed({})
        setError(null)
      }, 200)
    }
  }

  function setValue(catKey: string, fieldKey: string, val: string) {
    setValues((prev) => ({ ...prev, [`${catKey}.${fieldKey}`]: val }))
  }

  function getValue(catKey: string, fieldKey: string) {
    return values[`${catKey}.${fieldKey}`] ?? ''
  }

  function toggleCollapse(ci: number) {
    setCollapsed((prev) => ({ ...prev, [ci]: !prev[ci] }))
  }

  // ── Add field to an existing category ─────────────────────────────────────
  function addField(ci: number) {
    const label = window.prompt('Field label:')
    if (!label?.trim()) return
    const key = labelToKey(label)
    setSchema((prev) => {
      const next = deepClone(prev)
      next[ci].fields.push({ key, label: label.trim(), type: 'textarea', ph: `Enter ${label}…` })
      return next
    })
  }

  // ── Add custom category ────────────────────────────────────────────────────
  function addCategory() {
    const catLabel = window.prompt('Category name:')
    if (!catLabel?.trim()) return
    const catKey = labelToKey(catLabel)
    const fieldLabel = window.prompt(`First field name for "${catLabel}":`)
    if (!fieldLabel?.trim()) return
    const fieldKey = labelToKey(fieldLabel)

    setSchema((prev) => [
      ...prev,
      {
        key: catKey,
        label: catLabel.trim(),
        custom: true,
        fields: [
          {
            key: fieldKey,
            label: fieldLabel.trim(),
            type: 'textarea',
            ph: `Enter ${fieldLabel}…`,
          },
        ],
      },
    ])
    // Auto-expand new category
    setCollapsed((prev) => ({ ...prev, [schema.length]: false }))
  }

  // ── Save ───────────────────────────────────────────────────────────────────
  async function handleSave() {
    // Build data map: { categoryKey: { fieldKey: value } }
    const data: Record<string, Record<string, string>> = {}
    let hasAny = false

    for (const cat of schema) {
      for (const field of cat.fields) {
        const val = getValue(cat.key, field.key)
        if (val.trim()) {
          if (!data[cat.key]) data[cat.key] = {}
          data[cat.key][field.key] = val.trim()
          hasAny = true
        }
      }
    }

    if (!hasAny) {
      setError('Please fill in at least one field before saving.')
      return
    }

    setLoading(true)
    setError(null)

    const result = await dispatch(createCharacter({ projectId, data, schema }))

    if (createCharacter.rejected.match(result)) {
      setError(result.payload as string ?? 'Something went wrong.')
      setLoading(false)
      return
    }

    dispatch(addToast({ message: '✓ Character saved' }))
    handleOpen(false)
    setLoading(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpen}>
      <DialogContent
        className="sm:max-w-2xl max-h-[90vh] flex flex-col overflow-hidden p-0"
        style={{
          background: 'rgb(17 17 24)',
          border: '1px solid rgb(28 28 44)',
        }}
      >
        {/* ── Header ───────────────────────────────────────────────────────── */}
        <DialogHeader className="px-6 pt-6 pb-0 flex-shrink-0">
          <div className="flex items-center gap-3 mb-1">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(124,92,252,0.15)', border: '1px solid rgba(124,92,252,0.3)' }}
            >
              <UserRound className="w-4 h-4" style={{ color: 'rgb(124 92 252)' }} />
            </div>
            <div>
              <DialogTitle className="font-syne font-bold text-base leading-tight">
                New Character
              </DialogTitle>
              <p className="text-[0.72rem] mt-0.5" style={{ color: 'rgb(107 107 130)' }}>
                Empty fields are excluded from the JSON output
              </p>
            </div>
          </div>
          <div className="accent-line mt-3" />
        </DialogHeader>

        {/* ── Scrollable form body ──────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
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

          {schema.map((cat, ci) => (
            <CategoryBlock
              key={cat.key}
              cat={cat}
              ci={ci}
              collapsed={!!collapsed[ci]}
              onToggle={() => toggleCollapse(ci)}
              getValue={(fk) => getValue(cat.key, fk)}
              setValue={(fk, val) => setValue(cat.key, fk, val)}
              onAddField={() => addField(ci)}
            />
          ))}
        </div>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <div
          className="flex items-center justify-between gap-3 px-6 py-4 flex-shrink-0 flex-wrap"
          style={{ borderTop: '1px solid rgb(28 28 44)' }}
        >
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addCategory}
            className="gap-1.5 text-xs"
            style={{ color: 'rgb(107 107 130)', border: '1px solid rgb(28 28 44)' }}
          >
            <Plus className="w-3 h-3" />
            Add Category
          </Button>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => handleOpen(false)}
              disabled={loading}
              style={{ color: 'rgb(107 107 130)' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading}
              className="font-syne font-semibold gap-2"
              style={{ background: 'rgb(124 92 252)' }}
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {loading ? 'Saving…' : 'Save Character'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ─── Category block sub-component ─────────────────────────────────────────────

interface CategoryBlockProps {
  cat: CharacterCategorySchema
  ci: number
  collapsed: boolean
  onToggle: () => void
  getValue: (fieldKey: string) => string
  setValue: (fieldKey: string, val: string) => void
  onAddField: () => void
}

function CategoryBlock({
  cat,
  ci,
  collapsed,
  onToggle,
  getValue,
  setValue,
  onAddField,
}: CategoryBlockProps) {
  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ background: 'rgb(9 9 14)', border: '1px solid rgb(28 28 44)' }}
    >
      {/* Header */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors duration-150"
        style={{ background: 'rgba(124,92,252,0.06)' }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(124,92,252,0.1)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(124,92,252,0.06)'
        }}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-syne font-bold text-sm">{cat.label}</span>
          <span
            className="font-mono text-[0.62rem] px-1.5 py-0.5 rounded"
            style={{
              background: 'rgba(124,92,252,0.13)',
              color: 'rgb(124 92 252)',
              border: '1px solid rgba(124,92,252,0.25)',
            }}
          >
            {cat.key}
          </span>
          {cat.custom && (
            <span
              className="font-mono text-[0.6rem] px-1.5 py-0.5 rounded"
              style={{
                background: 'rgba(0,229,204,0.08)',
                color: 'rgb(0 229 204)',
                border: '1px solid rgba(0,229,204,0.25)',
              }}
            >
              custom
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span
            className="font-mono text-[0.62rem]"
            style={{ color: 'rgb(107 107 130)' }}
          >
            {cat.fields.length} fields
          </span>
          {collapsed ? (
            <ChevronRight className="w-3.5 h-3.5" style={{ color: 'rgb(107 107 130)' }} />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" style={{ color: 'rgb(107 107 130)' }} />
          )}
        </div>
      </button>

      {/* Fields */}
      {!collapsed && (
        <div className="p-4 space-y-3">
          {cat.fields.map((field) => (
            <div key={field.key}>
              <Label
                htmlFor={`${cat.key}-${field.key}`}
                className="font-mono text-[0.67rem] uppercase tracking-wider block mb-1.5"
                style={{ color: 'rgb(107 107 130)' }}
              >
                {field.label}
              </Label>
              {field.type === 'textarea' ? (
                <Textarea
                  id={`${cat.key}-${field.key}`}
                  value={getValue(field.key)}
                  onChange={(e) => setValue(field.key, e.target.value)}
                  placeholder={field.ph}
                  rows={2}
                  className="text-sm resize-y"
                  style={{
                    background: 'rgb(17 17 24)',
                    borderColor: 'rgb(28 28 44)',
                  }}
                />
              ) : (
                <Input
                  id={`${cat.key}-${field.key}`}
                  value={getValue(field.key)}
                  onChange={(e) => setValue(field.key, e.target.value)}
                  placeholder={field.ph}
                  className="text-sm"
                  style={{
                    background: 'rgb(17 17 24)',
                    borderColor: 'rgb(28 28 44)',
                  }}
                />
              )}
            </div>
          ))}

          {/* Add field button */}
          <button
            type="button"
            onClick={onAddField}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition-colors duration-150"
            style={{
              border: '1px dashed rgb(37 37 53)',
              color: 'rgb(107 107 130)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(124,92,252,0.4)'
              e.currentTarget.style.color = 'rgb(124 92 252)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgb(37 37 53)'
              e.currentTarget.style.color = 'rgb(107 107 130)'
            }}
          >
            <Plus className="w-3 h-3" />
            Add Field
          </button>
        </div>
      )}
    </div>
  )
}