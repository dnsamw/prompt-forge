/**
 * constants/characterSchema.ts
 *
 * The default category + field schema used when creating a new character.
 * This is the source of truth for the character form builder.
 *
 * Rules:
 *  - `key`  must be a valid JS object key (no spaces, use underscores)
 *  - `type` drives whether we render <input> or <textarea>
 *  - `ph`   is the placeholder shown in the form field
 *
 * Dot-notation in field keys (e.g. "skin.texture") tells the prompt
 * builder to create a nested object inside the category:
 *   facial_specs.skin.texture → { facial_specs: { skin: { texture: '...' } } }
 *
 * Users can add custom categories and fields at runtime — those are
 * merged into a copy of this array stored on the Character row (schema[]).
 * Never mutate this constant directly.
 */

import type { CharacterCategorySchema } from '@/types'

export const BASE_CHARACTER_SCHEMA: CharacterCategorySchema[] = [
  {
    key: 'subject',
    label: 'Subject',
    fields: [
      {
        key: 'name',
        label: 'Name',
        type: 'input',
        ph: 'e.g. Nethmi',
      },
      {
        key: 'age',
        label: 'Age',
        type: 'input',
        ph: 'e.g. 18',
      },
      {
        key: 'ethnicity',
        label: 'Ethnicity',
        type: 'input',
        ph: 'e.g. Sri Lankan (Fair-skinned/Ivory)',
      },
      {
        key: 'beauty_profile',
        label: 'Beauty Profile',
        type: 'textarea',
        ph: 'e.g. Striking teen beauty, sharp facial symmetry, youthful high-fashion features.',
      },
    ],
  },
  {
    key: 'facial_specs',
    label: 'Facial Specs',
    fields: [
      {
        key: 'skin.texture',
        label: 'Skin Texture',
        type: 'textarea',
        ph: 'e.g. Clean, youthful skin grain. Visible micro-pores on nose and forehead...',
      },
      {
        key: 'skin.complexion',
        label: 'Skin Complexion',
        type: 'textarea',
        ph: 'e.g. Fair ivory with natural cool undertones. Fresh and clear skin...',
      },
      {
        key: 'skin.imperfections_for_realism',
        label: 'Skin Imperfections (Realism)',
        type: 'textarea',
        ph: 'e.g. No birthmarks. Subtle natural skin-tone variations under the eyes...',
      },
      {
        key: 'eyes.appearance',
        label: 'Eye Appearance',
        type: 'textarea',
        ph: 'e.g. Sharp almond-shaped eyes, dark espresso irises with high-definition reflections.',
      },
      {
        key: 'eyes.details',
        label: 'Eye Details',
        type: 'textarea',
        ph: 'e.g. Bare eyes. Naturally dark, long, straight lashes. Authentic eyelid creases...',
      },
      {
        key: 'eyes.eyebrows',
        label: 'Eyebrows',
        type: 'textarea',
        ph: 'e.g. Naturally full, dark, and youthful. Individual hair strands visible...',
      },
      {
        key: 'lips.state',
        label: 'Lips',
        type: 'textarea',
        ph: 'e.g. Bare, soft-pink matte texture. Defined cupid\'s bow. Natural lip lines...',
      },
    ],
  },
  {
    key: 'hair_details',
    label: 'Hair Details',
    fields: [
      {
        key: 'texture',
        label: 'Hair Texture',
        type: 'textarea',
        ph: 'e.g. Silky, jet-black hair with high natural volume.',
      },
      {
        key: 'realism_anchor',
        label: 'Realism Anchor',
        type: 'textarea',
        ph: 'e.g. Visible baby hairs along the hairline. Natural scalp visible at the hair part...',
      },
    ],
  },
  {
    key: 'environment_and_light',
    label: 'Environment & Lighting',
    fields: [
      {
        key: 'lighting',
        label: 'Lighting',
        type: 'textarea',
        ph: 'e.g. Raw, flat daylight (overcast or window light). No studio lamps...',
      },
      {
        key: 'camera_feel',
        label: 'Camera Feel',
        type: 'textarea',
        ph: 'e.g. Candid smartphone-style shot, sharp focus on the eyes. High-resolution raw (8K).',
      },
      {
        key: 'background',
        label: 'Background',
        type: 'textarea',
        ph: 'e.g. Blurry, ordinary bedroom background or plain wall...',
      },
    ],
  },
  {
    key: 'strict_constraints',
    label: 'Strict Constraints',
    fields: [
      {
        key: 'forbidden',
        label: 'Forbidden (comma-separated)',
        type: 'textarea',
        ph: 'makeup, eyeliner, lipstick, foundation, filters, cinematic lighting, color grading...',
      },
      {
        key: 'required',
        label: 'Required (comma-separated)',
        type: 'textarea',
        ph: '100% photorealistic, raw camera output, youthful skin texture, no retouching',
      },
    ],
  },
]

/** Returns a deep clone safe to mutate (e.g. for the form builder) */
export function getDefaultSchema(): CharacterCategorySchema[] {
  return JSON.parse(JSON.stringify(BASE_CHARACTER_SCHEMA))
}