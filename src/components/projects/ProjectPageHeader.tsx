'use client'

/**
 * components/projects/ProjectPageHeader.tsx
 *
 * Header section rendered at the top of the project page.
 * Shows the project name, description, character count badge,
 * and the Edit / Delete project + New Character action buttons.
 *
 * Also mounts the project modals so they're available on this page.
 */

import { Pencil, Trash2, Plus, Users } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { openModal } from '@/store/slices/uiSlice'
import { selectCharactersByProject } from '@/store/slices/charactersSlice'
import type { Project } from '@/types'
import ProjectFormModal from './ProjectFormModal'
import DeleteProjectDialog from './DeleteProjectDialog'

interface Props {
  project: Project
}

export default function ProjectPageHeader({ project }: Props) {
  const dispatch = useAppDispatch()
  const characters = useAppSelector(selectCharactersByProject(project.id))
  const count = characters.length

  return (
    <>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        {/* Left: title + meta */}
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-syne font-black text-2xl leading-tight">
              {project.name}
            </h1>
            {/* Character count badge */}
            <span
              className="font-mono text-[0.67rem] px-2 py-0.5 rounded"
              style={{
                background: 'rgba(124,92,252,0.13)',
                color: 'rgb(124 92 252)',
                border: '1px solid rgba(124,92,252,0.28)',
              }}
            >
              {count} character{count !== 1 ? 's' : ''}
            </span>
          </div>
          {project.description && (
            <p
              className="text-sm mt-1.5 max-w-xl leading-relaxed"
              style={{ color: 'rgb(107 107 130)' }}
            >
              {project.description}
            </p>
          )}
          <p
            className="font-mono text-[0.65rem] mt-2"
            style={{ color: 'rgb(107 107 130)' }}
          >
            AI character prompt library for this project
          </p>
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Edit */}
          <button
            onClick={() =>
              dispatch(openModal({ modal: 'project', editingId: project.id }))
            }
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all duration-150"
            style={{
              background: 'transparent',
              border: '1px solid rgb(28 28 44)',
              color: 'rgb(107 107 130)',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget
              el.style.borderColor = 'rgba(124,92,252,0.5)'
              el.style.color = 'rgb(232 232 240)'
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget
              el.style.borderColor = 'rgb(28 28 44)'
              el.style.color = 'rgb(107 107 130)'
            }}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Edit</span>
          </button>

          {/* Delete */}
          <button
            onClick={() =>
              dispatch(openModal({ modal: 'deleteProject', editingId: project.id }))
            }
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all duration-150"
            style={{
              background: 'transparent',
              border: '1px solid rgb(28 28 44)',
              color: 'rgb(107 107 130)',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget
              el.style.borderColor = 'rgba(255,77,109,0.4)'
              el.style.color = 'rgb(255 77 109)'
              el.style.background = 'rgba(255,77,109,0.06)'
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget
              el.style.borderColor = 'rgb(28 28 44)'
              el.style.color = 'rgb(107 107 130)'
              el.style.background = 'transparent'
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Delete</span>
          </button>

          {/* New Character — primary CTA */}
          <button
            onClick={() => dispatch(openModal({ modal: 'character' }))}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-syne font-semibold text-sm text-white transition-all duration-200 hover:-translate-y-px"
            style={{
              background: 'rgb(124 92 252)',
              boxShadow: '0 2px 12px rgba(124,92,252,0.25)',
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Character
          </button>
        </div>
      </div>

      {/* Mount modals */}
      <ProjectFormModal />
      <DeleteProjectDialog />
    </>
  )
}