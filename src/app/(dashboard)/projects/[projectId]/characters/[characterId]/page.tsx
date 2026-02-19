/**
 * app/(dashboard)/projects/[projectId]/characters/[characterId]/page.tsx
 *
 * Character page — shows the character portrait, details, and all their
 * scene prompts organised by type.
 *
 * Server Component: fetches character + prompts, validates ownership via RLS,
 * then passes data to client components via props and the Redux store.
 */

import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getUser, createClient } from '@/lib/supabase/server'
import { rowToCharacter, rowToPrompt, rowToProject } from '@/types'
import CharacterPageHeader from '@/components/characters/CharacterPageHeader'
import CharacterPortrait from '@/components/characters/CharacterPortrait'
import CharacterJsonActions from '@/components/characters/CharacterJsonActions'
import PromptsHydrator from '@/components/prompts/PromptsHydrator'
import PromptSection from '@/components/prompts/PromptSection'

interface Props {
  params: Promise<{ projectId: string; characterId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { characterId } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('characters')
    .select('name')
    .eq('id', characterId)
    .single()

  return { title: data?.name ?? 'Character' }
}

export default async function CharacterPage({ params }: Props) {
  const { projectId, characterId } = await params

  const user = await getUser()
  if (!user) redirect('/login')

  const supabase = await createClient()

  // Fetch character — RLS ensures user can only see their own
  const { data: characterRow, error: charError } = await supabase
    .from('characters')
    .select('*')
    .eq('id', characterId)
    .eq('project_id', projectId)
    .single()

  if (charError || !characterRow) notFound()

  // Fetch project for breadcrumb
  const { data: projectRow } = await supabase
    .from('projects')
    .select('id, name')
    .eq('id', projectId)
    .single()

  // Fetch prompts for this character
  const { data: promptRows } = await supabase
    .from('prompts')
    .select('*')
    .eq('character_id', characterId)
    .order('created_at', { ascending: false })

  const character = rowToCharacter(characterRow)
  const prompts = (promptRows ?? []).map(rowToPrompt)
  const projectName = projectRow?.name ?? 'Project'

  return (
    <>
      {/* Hydrate Redux store with server-fetched prompts */}
      <PromptsHydrator characterId={characterId} prompts={prompts} />

      {/* Breadcrumb + delete button */}
      <CharacterPageHeader
        character={character}
        projectId={projectId}
        projectName={projectName}
      />

      {/* Portrait + character info + JSON actions */}
      <div className="flex gap-6 flex-wrap mt-5 mb-7 items-start">
        <CharacterPortrait character={character} />

        <div className="flex-1 min-w-[240px]">
          <h1 className="font-syne font-black text-2xl mb-1">{character.name}</h1>
          {character.ethnicity && (
            <p className="text-sm mb-3" style={{ color: 'rgb(152 152 170)' }}>
              {character.ethnicity}
            </p>
          )}
          {character.data?.subject?.beauty_profile && (
            <p
              className="text-sm italic leading-relaxed mb-4"
              style={{ color: 'rgb(152 152 170)' }}
            >
              &ldquo;{character.data.subject.beauty_profile}&rdquo;
            </p>
          )}

          {/* Category badges */}
          <div className="flex flex-wrap gap-1.5 mb-5">
            {Object.keys(character.data ?? {}).map((key) => (
              <span
                key={key}
                className="font-mono text-[0.67rem] px-2 py-0.5 rounded"
                style={{
                  background: 'rgba(124,92,252,0.13)',
                  color: 'rgb(124 92 252)',
                  border: '1px solid rgba(124,92,252,0.28)',
                }}
              >
                {key}
              </span>
            ))}
          </div>

          <CharacterJsonActions character={character} />
        </div>
      </div>

      <div
        className="h-px mb-6"
        style={{
          background: 'linear-gradient(90deg, rgb(124 92 252), rgb(0 229 204), transparent)',
        }}
      />

      {/* Prompt library */}
      <PromptSection
        characterId={characterId}
        projectId={projectId}
        initialPrompts={prompts}
      />
    </>
  )
}