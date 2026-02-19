'use client'

/**
 * components/projects/DashboardEmptyState.tsx
 *
 * Full-page empty state shown on /dashboard when the user has no projects.
 * Opens the new project modal on button click.
 */

import { Video, Plus, Sparkles } from 'lucide-react'
import { useAppDispatch } from '@/store/hooks'
import { openModal } from '@/store/slices/uiSlice'
import ProjectFormModal from './ProjectFormModal'
import DeleteProjectDialog from './DeleteProjectDialog'

export default function DashboardEmptyState() {
  const dispatch = useAppDispatch()

  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6 gap-5">
        {/* Icon */}
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{
            background: 'rgba(124,92,252,0.1)',
            border: '1px solid rgba(124,92,252,0.2)',
          }}
        >
          <Video className="w-9 h-9" style={{ color: 'rgb(124 92 252)' }} />
        </div>

        {/* Copy */}
        <div>
          <h1 className="font-syne font-bold text-2xl mb-2">
            Welcome to PromptForge
          </h1>
          <p className="text-sm max-w-sm leading-relaxed" style={{ color: 'rgb(107 107 130)' }}>
            Create your first project to start organising AI video characters and
            generation prompts.
          </p>
        </div>

        {/* Feature hints */}
        <div className="flex flex-wrap justify-center gap-3 my-1">
          {[
            'Character prompt builder',
            'Reference sheets',
            'Scene & portrait prompts',
            'Video prompts',
          ].map((f) => (
            <span
              key={f}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
              style={{
                background: 'rgb(21 21 31)',
                border: '1px solid rgb(37 37 53)',
                color: 'rgb(152 152 170)',
              }}
            >
              <Sparkles className="w-3 h-3" style={{ color: 'rgb(124 92 252)' }} />
              {f}
            </span>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => dispatch(openModal({ modal: 'project' }))}
          className="flex items-center gap-2 px-6 py-3 rounded-lg font-syne font-semibold text-sm text-white transition-all duration-200 hover:-translate-y-px"
          style={{
            background: 'rgb(124 92 252)',
            boxShadow: '0 4px 20px rgba(124,92,252,0.3)',
          }}
        >
          <Plus className="w-4 h-4" />
          Create First Project
        </button>
      </div>

      {/* Modals — mounted here so they work on the empty state page */}
      <ProjectFormModal />
      <DeleteProjectDialog />
    </>
  )
}