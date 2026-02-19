/**
 * app/(dashboard)/projects/[projectId]/page.tsx
 *
 * Project page — shows the character grid for the selected project.
 *
 * Server Component: fetches the project + its characters, validates ownership,
 * then renders the grid. Characters are also pushed into the Redux store via
 * the CharacterGridHydrator so client interactions (create/delete) update
 * the UI without full page reloads.
 */

import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getUser, createClient } from '@/lib/supabase/server'
import { rowToProject, rowToCharacter } from '@/types'
import CharacterGrid from '@/components/characters/CharacterGrid'
import CharacterGridHydrator from '@/components/characters/CharacterGridHydrator'
import ProjectPageHeader from '@/components/projects/ProjectPageHeader'

interface Props {
  params: Promise<{ projectId: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectId } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('projects')
    .select('name')
    .eq('id', projectId)
    .single()

  return { title: data?.name ?? 'Project' }
}

export default async function ProjectPage({ params }: Props) {
  const { projectId } = await params

  const user = await getUser()
  if (!user) redirect('/login')

  const supabase = await createClient()

  // Fetch project — also validates ownership via RLS
  const { data: projectRow, error: projError } = await supabase
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .single()

  if (projError || !projectRow) notFound()

  // Fetch characters for this project
  const { data: characterRows } = await supabase
    .from('characters')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  const project = rowToProject(projectRow)
  const characters = (characterRows ?? []).map(rowToCharacter)

  return (
    <>
      {/* Hydrate the Redux store with server-fetched characters */}
      <CharacterGridHydrator projectId={projectId} characters={characters} />

      <ProjectPageHeader project={project} />

      <div
        className="h-px my-5"
        style={{
          background: 'linear-gradient(90deg, rgb(124 92 252), rgb(0 229 204), transparent)',
        }}
      />

      <CharacterGrid projectId={projectId} initialCharacters={characters} />
    </>
  )
}