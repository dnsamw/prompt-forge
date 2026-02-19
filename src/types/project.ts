import type { ProjectRow } from './database';

// ─── App-level Project model ──────────────────────────────────────────────────
// This is what components and Redux store work with.
// Dates are kept as strings (ISO) — format them in the UI layer.

export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string;       // always a string (null → '') for form convenience
  createdAt: string;
  updatedAt: string;
  characterCount?: number;   // joined/computed — not stored in DB
}

// ─── Form values ──────────────────────────────────────────────────────────────

export interface ProjectFormValues {
  name: string;
  description: string;
}

// ─── Converters ───────────────────────────────────────────────────────────────

/** Map a raw Supabase row → app Project model */
export function rowToProject(row: ProjectRow): Project {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    description: row.description ?? '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}