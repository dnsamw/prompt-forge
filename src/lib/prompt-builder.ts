/**
 * lib/prompt-builder.ts
 *
 * Pure functions that convert stored Character and Prompt data into the
 * final JSON structures you copy into your AI video generation tool.
 *
 * No Supabase, no Redux — just data in, clean JSON out.
 * This makes the logic easy to test and reuse anywhere in the app.
 */

import type {
  Character,
  CharacterPromptJson,
  Prompt,
  PromptOutputJson,
  ReferenceSheetPromptJson,
  ChangeClothesPromptJson,
  ScenePromptJson,
  PortraitPromptJson,
  VideoPromptJson,
} from '@/types'
import type { CharacterCategorySchema } from '@/types/database'
import { removeEmpty } from './utils'

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Write a value at a dot-notation path into an object, creating nested
 * objects along the way.
 *
 * setNested({}, 'skin.texture', 'smooth') → { skin: { texture: 'smooth' } }
 */
function setNested(
  obj: Record<string, unknown>,
  path: string,
  value: unknown,
): void {
  const parts = path.split('.')
  let current = obj
  for (let i = 0; i < parts.length - 1; i++) {
    if (typeof current[parts[i]] !== 'object' || current[parts[i]] === null) {
      current[parts[i]] = {}
    }
    current = current[parts[i]] as Record<string, unknown>
  }
  current[parts[parts.length - 1]] = value
}

/**
 * Fields that hold comma-separated values and should become string arrays
 * in the JSON output.
 */
const ARRAY_FIELDS = new Set(['forbidden', 'required'])

/**
 * Parse a comma-separated string into a trimmed, filtered string array.
 */
function parseArrayField(value: string): string[] {
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
}

// ─── Character prompt builder ─────────────────────────────────────────────────

/**
 * Build the character definition JSON from a Character's stored data and schema.
 *
 * The schema is the snapshot saved at character-creation time, so even if
 * BASE_CHARACTER_SCHEMA changes later, existing characters render correctly.
 *
 * Output mirrors the example JSON:
 * {
 *   subject: { name, age, ethnicity, beauty_profile },
 *   facial_specs: { skin: { texture, complexion }, eyes: { ... }, lips: { ... } },
 *   hair_details: { texture, realism_anchor },
 *   environment_and_light: { lighting, camera_feel, background },
 *   strict_constraints: { forbidden: [...], required: [...] },
 *   ...customCategories
 * }
 */
export function buildCharacterPromptJson(character: Character): CharacterPromptJson {
  const result: Record<string, unknown> = {}

  for (const category of character.schema as CharacterCategorySchema[]) {
    const categoryData = character.data[category.key] ?? {}
    const categoryOutput: Record<string, unknown> = {}

    for (const field of category.fields) {
      const value = categoryData[field.key]
      if (!value || value.trim() === '') continue

      const parsedValue = ARRAY_FIELDS.has(field.key)
        ? parseArrayField(value)
        : value

      // Dot-notation → nested object
      setNested(categoryOutput, field.key, parsedValue)
    }

    if (Object.keys(categoryOutput).length > 0) {
      result[category.key] = categoryOutput
    }
  }

  return result as CharacterPromptJson
}

// ─── Prompt output builders ───────────────────────────────────────────────────

function buildReferenceSheetJson(fields: Record<string, string>): ReferenceSheetPromptJson {
  const out: ReferenceSheetPromptJson = {}

  // meta
  if (fields.target_model || fields.style_preset) {
    out.meta = {
      target_model: fields.target_model || undefined,
      objective: 'Technical Character Reference Sheet with Defined Grid',
      style_preset: fields.style_preset || undefined,
    }
  }

  // generation_parameters
  if (
    fields.aspect_ratio ||
    fields.output_quality ||
    fields.guidance_scale ||
    fields.seed
  ) {
    out.generation_parameters = {
      aspect_ratio: fields.aspect_ratio || undefined,
      output_quality: fields.output_quality || undefined,
      guidance_scale: fields.guidance_scale
        ? parseFloat(fields.guidance_scale)
        : undefined,
      seed: fields.seed !== undefined ? parseInt(fields.seed, 10) : undefined,
    }
  }

  // prompts
  if (fields.positive_prompt || fields.negative_prompt) {
    out.prompts = {
      positive_prompt: fields.positive_prompt || undefined,
      negative_prompt: fields.negative_prompt || undefined,
    }
  }

  return out
}

function buildChangeClothesJson(fields: Record<string, string>): ChangeClothesPromptJson {
  return {
    outfit_id: fields.outfit_id || undefined,
    prompts: {
      positive_prompt: fields.positive_prompt || undefined,
      negative_prompt: fields.negative_prompt || undefined,
    },
  }
}

function buildSceneJson(fields: Record<string, string>): ScenePromptJson {
  const out: ScenePromptJson = {}

  if (fields.location) out.location = fields.location
  if (fields.identity_protocol) out.identity_protocol = fields.identity_protocol

  if (fields.pose || fields.expression || fields.outfit) {
    out.character_parameters = {
      pose: fields.pose || undefined,
      expression: fields.expression || undefined,
      outfit: fields.outfit || undefined,
    }
  }

  out.prompts = {
    positive_prompt: fields.positive_prompt || undefined,
    negative_prompt: fields.negative_prompt || undefined,
  }

  return out
}

function buildPortraitJson(fields: Record<string, string>): PortraitPromptJson {
  return {
    location: fields.location || undefined,
    identity_protocol: fields.identity_protocol || undefined,
    positive_prompt: fields.positive_prompt || undefined,
    negative_prompt: fields.negative_prompt || undefined,
  }
}

function buildVideoJson(fields: Record<string, string>): VideoPromptJson {
  return {
    subject: fields.subject || undefined,
    action: fields.action || undefined,
    body_posture: fields.body_posture || undefined,
    movement: fields.movement || undefined,
    facial_control: fields.facial_control || undefined,
    voice: fields.voice || undefined,
    style: fields.style || undefined,
    dialogue: fields.dialogue || undefined,
  }
}

// ─── Main dispatcher ──────────────────────────────────────────────────────────

/**
 * Build the final output JSON for any prompt type.
 * The result is cleaned (empty values removed) and ready to copy.
 */
export function buildPromptOutputJson(prompt: Prompt): PromptOutputJson {
  let raw: PromptOutputJson

  switch (prompt.type) {
    case 'reference_sheet':
      raw = buildReferenceSheetJson(prompt.fields)
      break
    case 'change_clothes':
      raw = buildChangeClothesJson(prompt.fields)
      break
    case 'scene':
      raw = buildSceneJson(prompt.fields)
      break
    case 'portrait':
      raw = buildPortraitJson(prompt.fields)
      break
    case 'video':
      raw = buildVideoJson(prompt.fields)
      break
    default:
      raw = prompt.fields
  }

  return removeEmpty(raw as Record<string, unknown>) as PromptOutputJson
}

// ─── Formatted string output ──────────────────────────────────────────────────

/**
 * Stringify any prompt or character JSON for display / clipboard.
 */
export function toJsonString(data: unknown): string {
  return JSON.stringify(data, null, 2)
}

/**
 * Build the character JSON string — shortcut for Copy Prompt button.
 */
export function buildCharacterPromptString(character: Character): string {
  return toJsonString(buildCharacterPromptJson(character))
}

/**
 * Build a scene prompt JSON string — shortcut for Copy Prompt on a prompt card.
 */
export function buildPromptOutputString(prompt: Prompt): string {
  return toJsonString(buildPromptOutputJson(prompt))
}

// ─── Preview text ─────────────────────────────────────────────────────────────

/**
 * Return a short preview string for a prompt card (shown in the card body).
 * Tries the most descriptive field in priority order.
 */
export function getPromptPreview(prompt: Prompt, maxLength = 200): string {
  const { fields, type } = prompt

  const priorityKeys: Record<string, string[]> = {
    reference_sheet: ['positive_prompt'],
    change_clothes: ['positive_prompt'],
    scene: ['positive_prompt', 'location'],
    portrait: ['positive_prompt', 'location'],
    video: ['action', 'subject', 'dialogue'],
  }

  const keys = priorityKeys[type] ?? ['positive_prompt']

  for (const key of keys) {
    const value = fields[key]
    if (value?.trim()) {
      return value.length > maxLength
        ? value.slice(0, maxLength).trimEnd() + '…'
        : value
    }
  }

  return ''
}