/**
 * Raw Supabase table row types.
 * These match the exact column names and types in your database.
 *
 * When you later run `npx supabase gen types typescript`, you can
 * replace the contents of this file with the generated output and
 * update the aliases in the other type files accordingly.
 */

// ─── Projects ────────────────────────────────────────────────────────────────

export interface ProjectRow {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectInsert {
  id?: string;
  user_id: string;
  name: string;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectUpdate {
  name?: string;
  description?: string | null;
  updated_at?: string;
}

// ─── Characters ───────────────────────────────────────────────────────────────

export interface CharacterRow {
  id: string;
  project_id: string;
  user_id: string;
  name: string;                  // denormalized from data.subject.name for fast queries
  ethnicity: string | null;      // denormalized from data.subject.ethnicity
  image_url: string | null;      // Supabase Storage public URL
  data: Record<string, Record<string, string>>;  // the filled form values keyed by category
  schema: CharacterCategorySchema[];             // the schema snapshot at time of creation
  created_at: string;
  updated_at: string;
}

export interface CharacterInsert {
  id?: string;
  project_id: string;
  user_id: string;
  name: string;
  ethnicity?: string | null;
  image_url?: string | null;
  data: Record<string, Record<string, string>>;
  schema: CharacterCategorySchema[];
  created_at?: string;
  updated_at?: string;
}

export interface CharacterUpdate {
  name?: string;
  ethnicity?: string | null;
  image_url?: string | null;
  data?: Record<string, Record<string, string>>;
  schema?: CharacterCategorySchema[];
  updated_at?: string;
}

// Inline schema types (stored as JSONB in the character row)
export interface CharacterCategorySchema {
  key: string;
  label: string;
  custom?: boolean;
  fields: CharacterFieldSchema[];
}

export interface CharacterFieldSchema {
  key: string;
  label: string;
  type: 'input' | 'textarea';
  ph: string; // placeholder
}

// ─── Prompts ──────────────────────────────────────────────────────────────────

export type PromptType =
  | 'reference_sheet'
  | 'change_clothes'
  | 'scene'
  | 'portrait'
  | 'video';

export interface PromptRow {
  id: string;
  character_id: string;
  project_id: string;
  user_id: string;
  type: PromptType;
  fields: Record<string, string>;  // all field values keyed by field key
  created_at: string;
  updated_at: string;
}

export interface PromptInsert {
  id?: string;
  character_id: string;
  project_id: string;
  user_id: string;
  type: PromptType;
  fields: Record<string, string>;
  created_at?: string;
  updated_at?: string;
}

export interface PromptUpdate {
  type?: PromptType;
  fields?: Record<string, string>;
  updated_at?: string;
}

// ─── Supabase Storage ─────────────────────────────────────────────────────────

export interface StorageBucket {
  name: 'character-images';
  // path pattern: {user_id}/{character_id}/{filename}
}

// ─── Supabase Database shape (convenience for createClient generic) ───────────

export interface Database {
  public: {
    Tables: {
      projects: {
        Row: ProjectRow;
        Insert: ProjectInsert;
        Update: ProjectUpdate;
      };
      characters: {
        Row: CharacterRow;
        Insert: CharacterInsert;
        Update: CharacterUpdate;
      };
      prompts: {
        Row: PromptRow;
        Insert: PromptInsert;
        Update: PromptUpdate;
      };
    };
  };
}