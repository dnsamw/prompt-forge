import type { PromptRow, PromptType } from './database';

// Re-export PromptType so consumers only import from one place
export type { PromptType };

// ─── App-level Prompt model ───────────────────────────────────────────────────

export interface Prompt {
  id: string;
  characterId: string;
  projectId: string;
  userId: string;
  type: PromptType;
  /**
   * All field values keyed by their field key (flat).
   * e.g. { positive_prompt: '...', negative_prompt: '...', location: 'Kandy' }
   */
  fields: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

// ─── Prompt field config ──────────────────────────────────────────────────────

export interface PromptFieldConfig {
  key: string;
  label: string;
  type: 'input' | 'textarea';
  rows?: number;
  placeholder: string;
  /** Assigns this field to a grouped sub-section (e.g. 'meta', 'generation_parameters') */
  group?: string;
}

export interface PromptTypeConfig {
  label: string;
  /** CSS class suffix for the type pill colour */
  colorClass: string;
  icon: string;
  fields: PromptFieldConfig[];
}

// ─── Prompt output JSON shapes ────────────────────────────────────────────────
// One interface per prompt type so builders are strongly typed.

export interface ReferenceSheetPromptJson {
  meta?: {
    target_model?: string;
    objective?: string;
    style_preset?: string;
  };
  generation_parameters?: {
    aspect_ratio?: string;
    output_quality?: string;
    guidance_scale?: number;
    seed?: number;
  };
  prompts?: {
    positive_prompt?: string;
    negative_prompt?: string;
  };
}

export interface ChangeClothesPromptJson {
  outfit_id?: string;
  prompts?: {
    positive_prompt?: string;
    negative_prompt?: string;
  };
}

export interface ScenePromptJson {
  location?: string;
  identity_protocol?: string;
  character_parameters?: {
    subject?: string;
    pose?: string;
    expression?: string;
    outfit?: string;
  };
  prompts?: {
    positive_prompt?: string;
    negative_prompt?: string;
  };
}

export interface PortraitPromptJson {
  location?: string;
  identity_protocol?: string;
  positive_prompt?: string;
  negative_prompt?: string;
}

export interface VideoPromptJson {
  subject?: string;
  action?: string;
  body_posture?: string;
  movement?: string;
  facial_control?: string;
  voice?: string;
  style?: string;
  dialogue?: string;
}

export type PromptOutputJson =
  | ReferenceSheetPromptJson
  | ChangeClothesPromptJson
  | ScenePromptJson
  | PortraitPromptJson
  | VideoPromptJson
  | Record<string, unknown>;

// ─── Form ─────────────────────────────────────────────────────────────────────

export interface PromptFormValues {
  type: PromptType;
  fields: Record<string, string>;
}

// ─── Converters ───────────────────────────────────────────────────────────────

export function rowToPrompt(row: PromptRow): Prompt {
  return {
    id: row.id,
    characterId: row.character_id,
    projectId: row.project_id,
    userId: row.user_id,
    type: row.type,
    fields: row.fields,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ─── Type guard helpers ───────────────────────────────────────────────────────

export function isPromptType(value: string): value is PromptType {
  return ['reference_sheet', 'change_clothes', 'scene', 'portrait', 'video'].includes(value);
}