/**
 * lib/utils.ts
 *
 * General-purpose utilities used across the app.
 */

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// ─── Tailwind class merging ───────────────────────────────────────────────────

/**
 * Merges Tailwind class names safely, resolving conflicts intelligently.
 * This is the standard shadcn/ui utility — keep it here so all components
 * import from one place.
 *
 * Usage:
 *   cn('px-4 py-2', isActive && 'bg-accent', className)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── Date formatting ──────────────────────────────────────────────────────────

/**
 * Format an ISO date string into a short human-readable form.
 * e.g. "2024-03-15T10:30:00Z" → "Mar 15, 2024"
 */
export function formatDate(isoString: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(isoString))
}

/**
 * Format an ISO date string as a relative time string.
 * e.g. "3 days ago", "just now", "2 months ago"
 */
export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffMonths = Math.floor(diffDays / 30)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 30) return `${diffDays}d ago`
  if (diffMonths < 12) return `${diffMonths}mo ago`
  return formatDate(isoString)
}

// ─── String utilities ─────────────────────────────────────────────────────────

/**
 * Convert a human label into a safe object key.
 * "Skin Texture" → "skin_texture"
 * "My Custom-Field!" → "my_custom_field"
 */
export function labelToKey(label: string): string {
  return label
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_')
    .replace(/[^a-z0-9_.]/g, '')
    .replace(/^_+|_+$/g, '')     // trim leading/trailing underscores
}

/**
 * Truncate a string to a max length, appending an ellipsis if truncated.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength).trimEnd() + '…'
}

/**
 * Capitalise the first letter of each word.
 * "hello world" → "Hello World"
 */
export function titleCase(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase())
}

// ─── Clipboard ────────────────────────────────────────────────────────────────

/**
 * Copy text to the clipboard.
 * Falls back to the legacy execCommand approach for non-secure contexts.
 * Returns true on success, false on failure.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      return true
    }
    // Fallback for HTTP / older browsers
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none;'
    document.body.appendChild(ta)
    ta.select()
    const success = document.execCommand('copy')
    document.body.removeChild(ta)
    return success
  } catch {
    return false
  }
}

// ─── Supabase Storage ─────────────────────────────────────────────────────────

/**
 * Build the storage path for a character's portrait image.
 * Pattern: {userId}/{characterId}/{filename}
 */
export function buildImageStoragePath(
  userId: string,
  characterId: string,
  filename: string,
): string {
  // Sanitise the filename — keep extension, replace everything else
  const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg'
  return `${userId}/${characterId}/portrait.${ext}`
}

/**
 * Extract a file extension from a File object's type or name.
 * Defaults to 'jpg' if nothing can be determined.
 */
export function getFileExtension(file: File): string {
  const fromType: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  }
  return fromType[file.type] ?? file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
}

// ─── Object utilities ─────────────────────────────────────────────────────────

/**
 * Deep-clone any JSON-serialisable value.
 * Use this when you need a mutable copy of a schema array or config object.
 */
export function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}

/**
 * Remove keys with undefined or empty-string values from an object.
 * Useful for building clean JSON prompt outputs.
 */
export function removeEmpty(
  obj: Record<string, unknown>,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => {
      if (v === undefined || v === null || v === '') return false
      if (typeof v === 'object' && !Array.isArray(v)) {
        const cleaned = removeEmpty(v as Record<string, unknown>)
        return Object.keys(cleaned).length > 0
      }
      return true
    }),
  )
}