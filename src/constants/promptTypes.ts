/**
 * constants/promptTypes.ts
 *
 * Single source of truth for all five prompt types.
 * Used by:
 *   - PromptForm    — to render the correct fields
 *   - PromptCard    — to display the type pill
 *   - PromptTypeFilter — to build the filter tabs
 *   - prompt-builder.ts — to know how to assemble the JSON output
 *
 * Adding a new prompt type in the future means adding one entry here —
 * all consuming components pick it up automatically.
 */

import type { PromptType, PromptTypeConfig } from '@/types'

export const PROMPT_TYPES: Record<PromptType, PromptTypeConfig> = {
  // ── Character Reference Sheet ─────────────────────────────────────────────
  reference_sheet: {
    label: 'Character Reference Sheet',
    colorClass: 'prompt-type-ref',
    icon: 'LayoutGrid',           // lucide icon name
    fields: [
      // meta group
      {
        key: 'target_model',
        label: 'Target Model',
        type: 'input',
        placeholder: 'e.g. Nano Banana Pro',
        group: 'meta',
      },
      {
        key: 'style_preset',
        label: 'Style Preset',
        type: 'input',
        placeholder: 'e.g. Raw Photorealism',
        group: 'meta',
      },
      // generation_parameters group
      {
        key: 'aspect_ratio',
        label: 'Aspect Ratio',
        type: 'input',
        placeholder: 'e.g. 16:9',
        group: 'generation_parameters',
      },
      {
        key: 'output_quality',
        label: 'Output Quality',
        type: 'input',
        placeholder: 'e.g. max',
        group: 'generation_parameters',
      },
      {
        key: 'guidance_scale',
        label: 'Guidance Scale',
        type: 'input',
        placeholder: 'e.g. 7.5',
        group: 'generation_parameters',
      },
      {
        key: 'seed',
        label: 'Seed',
        type: 'input',
        placeholder: 'e.g. -1',
        group: 'generation_parameters',
      },
      // ungrouped — rendered after groups
      {
        key: 'positive_prompt',
        label: 'Positive Prompt',
        type: 'textarea',
        rows: 6,
        placeholder:
          'Create a professional character reference sheet based strictly on the uploaded reference image...',
      },
      {
        key: 'negative_prompt',
        label: 'Negative Prompt',
        type: 'textarea',
        rows: 3,
        placeholder: 'merged panels, overlapping images, bleeding edges, no borders...',
      },
    ],
  },

  // ── Change Clothes ────────────────────────────────────────────────────────
  change_clothes: {
    label: 'Change Clothes',
    colorClass: 'prompt-type-outfit',
    icon: 'Shirt',
    fields: [
      {
        key: 'outfit_id',
        label: 'Outfit ID / Name',
        type: 'input',
        placeholder: 'e.g. office_professional_02',
      },
      {
        key: 'positive_prompt',
        label: 'Positive Prompt',
        type: 'textarea',
        rows: 6,
        placeholder:
          'Professional technical character reference sheet. [Maintain identical facial features/body from reference]...',
      },
      {
        key: 'negative_prompt',
        label: 'Negative Prompt',
        type: 'textarea',
        rows: 3,
        placeholder: 'messy hair, unkempt eyebrows, messy lipstick, heavy eyeshadow...',
      },
    ],
  },

  // ── Image / Scene ─────────────────────────────────────────────────────────
  scene: {
    label: 'Image / Scene',
    colorClass: 'prompt-type-scene',
    icon: 'Mountain',
    fields: [
      {
        key: 'location',
        label: 'Location',
        type: 'input',
        placeholder: 'e.g. Kandy Highlands, misty morning atmosphere',
      },
      {
        key: 'identity_protocol',
        label: 'Identity Protocol',
        type: 'textarea',
        rows: 2,
        placeholder: 'STRICTLY USE UPLOADED REFERENCE IMAGES FOR FACE, HAIR, AND OUTFIT.',
      },
      {
        key: 'pose',
        label: 'Pose',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. Standing naturally, body angled slightly (30°), head tilted softly to the left...',
      },
      {
        key: 'expression',
        label: 'Expression',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. Magnetic closed-mouth smile. Wide, smiling eyes making direct soulful eye contact...',
      },
      {
        key: 'outfit',
        label: 'Outfit Notes',
        type: 'textarea',
        rows: 2,
        placeholder: 'e.g. Identical dusty rose pink outfit from the reference image...',
      },
      {
        key: 'positive_prompt',
        label: 'Positive Prompt',
        type: 'textarea',
        rows: 6,
        placeholder: 'A raw, unedited 8K vlog-still. The girl is standing in the mist in Kandy...',
      },
      {
        key: 'negative_prompt',
        label: 'Negative Prompt',
        type: 'textarea',
        rows: 3,
        placeholder: 'wrong dress, different outfit, teeth, open mouth, hand near face...',
      },
    ],
  },

  // ── Portrait ──────────────────────────────────────────────────────────────
  portrait: {
    label: 'Portrait',
    colorClass: 'prompt-type-portrait',
    icon: 'UserSquare',
    fields: [
      {
        key: 'location',
        label: 'Location / Setting',
        type: 'input',
        placeholder: 'e.g. Traditional Walawwa Courtyard',
      },
      {
        key: 'identity_protocol',
        label: 'Identity Protocol',
        type: 'textarea',
        rows: 2,
        placeholder:
          'STRICTLY USE UPLOADED REFERENCE IMAGE FOR FACE AND SAREE. REMOVE ALL JEWELRY.',
      },
      {
        key: 'positive_prompt',
        label: 'Positive Prompt',
        type: 'textarea',
        rows: 6,
        placeholder:
          'A medium-close-up shot (framing from mid-chest to head). She is wearing the maroon robe...',
      },
      {
        key: 'negative_prompt',
        label: 'Negative Prompt',
        type: 'textarea',
        rows: 3,
        placeholder: 'jewelry, necklace, earrings, chains, gold, silver, bangles, makeup...',
      },
    ],
  },

  // ── Video ─────────────────────────────────────────────────────────────────
  video: {
    label: 'Video',
    colorClass: 'prompt-type-video',
    icon: 'Video',
    fields: [
      {
        key: 'subject',
        label: 'Subject / Character',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. Animate the Buddhist nun in the uploaded reference image. Maintain the exact face...',
      },
      {
        key: 'action',
        label: 'Action',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. She is seated calmly and speaking directly to the camera in a composed, monastic manner...',
      },
      {
        key: 'body_posture',
        label: 'Body Posture & Hands',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. Posture is upright, dignified, and still. Both hands remain resting on her lap at all times...',
      },
      {
        key: 'movement',
        label: 'Movement Control',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. Movements are extremely minimal. Only subtle natural breathing is visible...',
      },
      {
        key: 'facial_control',
        label: 'Facial Control',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. Expression remains serene and restrained. A very slight compassionate smile may appear...',
      },
      {
        key: 'voice',
        label: 'Voice & Accent Control',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. Soft, neutral American accent. Warm, gentle, and meditative. Slow pacing...',
      },
      {
        key: 'style',
        label: 'Style',
        type: 'textarea',
        rows: 2,
        placeholder:
          'e.g. Raw, unedited camera footage. No cinematic effects. Realistic, natural light...',
      },
      {
        key: 'dialogue',
        label: 'Dialogue / Script',
        type: 'textarea',
        rows: 3,
        placeholder:
          'e.g. "We often think happiness is found in a new luxury vehicle or a big house..."',
      },
    ],
  },
}

/** Ordered list of prompt types for rendering tabs / selects consistently */
export const PROMPT_TYPE_ORDER: PromptType[] = [
  'reference_sheet',
  'change_clothes',
  'scene',
  'portrait',
  'video',
]

/** Human-readable label for a given type */
export function getPromptTypeLabel(type: PromptType): string {
  return PROMPT_TYPES[type]?.label ?? type
}

/** Lucide icon name for a given type */
export function getPromptTypeIcon(type: PromptType): string {
  return PROMPT_TYPES[type]?.icon ?? 'FileText'
}

/** CSS color class for the type pill */
export function getPromptTypeColorClass(type: PromptType): string {
  return PROMPT_TYPES[type]?.colorClass ?? 'prompt-type-ref'
}