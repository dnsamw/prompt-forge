import type {
  CharacterRow,
  CharacterCategorySchema,
  CharacterFieldSchema,
} from './database';

// Re-export schema types so consumers only need to import from one place
export type { CharacterCategorySchema, CharacterFieldSchema };

// ─── App-level Character model ────────────────────────────────────────────────

export interface Character {
  id: string;
  projectId: string;
  userId: string;
  name: string;
  ethnicity: string;           // null → ''
  imageUrl: string | null;
  /**
   * Filled form values.
   * Shape: { [categoryKey]: { [fieldKey]: string } }
   * e.g.  { subject: { name: 'Nethmi', age: '18' }, hair_details: { texture: '...' } }
   */
  data: Record<string, Record<string, string>>;
  /**
   * Snapshot of the schema at creation time so the form can be
   * re-rendered correctly even after BASE_SCHEMA changes.
   */
  schema: CharacterCategorySchema[];
  createdAt: string;
  updatedAt: string;
  promptCount?: number;        // computed — not stored in DB
}

// ─── The final JSON prompt shape output ───────────────────────────────────────
// This mirrors the structure from the original example JSON.

export interface CharacterPromptJson {
  subject?: {
    name?: string;
    age?: string | number;
    ethnicity?: string;
    beauty_profile?: string;
    [key: string]: unknown;
  };
  facial_specs?: {
    skin?: { texture?: string; complexion?: string; imperfections_for_realism?: string };
    eyes?: { appearance?: string; details?: string; eyebrows?: string };
    lips?: { state?: string };
    [key: string]: unknown;
  };
  hair_details?: {
    texture?: string;
    realism_anchor?: string;
    [key: string]: unknown;
  };
  environment_and_light?: {
    lighting?: string;
    camera_feel?: string;
    background?: string;
    [key: string]: unknown;
  };
  strict_constraints?: {
    forbidden?: string[];
    required?: string[];
    [key: string]: unknown;
  };
  [key: string]: unknown;     // custom categories
}

// ─── Form ─────────────────────────────────────────────────────────────────────

/**
 * The working state while the character creation form is open.
 * `values` is a flat map from `"categoryKey.fieldKey"` → string,
 * which makes controlled inputs straightforward.
 */
export interface CharacterFormState {
  schema: CharacterCategorySchema[];
  values: Record<string, string>;  // key: `${categoryKey}.${fieldKey}`
}

// ─── Converters ───────────────────────────────────────────────────────────────

export function rowToCharacter(row: CharacterRow): Character {
  return {
    id: row.id,
    projectId: row.project_id,
    userId: row.user_id,
    name: row.name,
    ethnicity: row.ethnicity ?? '',
    imageUrl: row.image_url,
    data: row.data,
    schema: row.schema,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}