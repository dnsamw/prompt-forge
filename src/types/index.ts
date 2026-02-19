// Single import point for all app types.
// Usage: import type { Project, Character, Prompt } from '@/types'

export type {
  // Database (raw Supabase rows — use sparingly outside lib/)
  Database,
  ProjectRow, ProjectInsert, ProjectUpdate,
  CharacterRow, CharacterInsert, CharacterUpdate,
  CharacterCategorySchema, CharacterFieldSchema,
  PromptRow, PromptInsert, PromptUpdate,
  PromptType,
} from './database';

export type {
  Project,
  ProjectFormValues,
} from './project';
export { rowToProject } from './project';

export type {
  Character,
  CharacterPromptJson,
  CharacterFormState,
} from './character';
export { rowToCharacter } from './character';

export type {
  Prompt,
  PromptFieldConfig,
  PromptTypeConfig,
  PromptFormValues,
  PromptOutputJson,
  ReferenceSheetPromptJson,
  ChangeClothesPromptJson,
  ScenePromptJson,
  PortraitPromptJson,
  VideoPromptJson,
} from './prompt';
export { rowToPrompt, isPromptType } from './prompt';