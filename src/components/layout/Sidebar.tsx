'use client'

/**
 * components/layout/Sidebar.tsx
 *
 * Left sidebar — always visible on desktop, slides in as a drawer on mobile.
 *
 * Renders:
 *  - Logo / brand mark
 *  - "New Project" button → opens the project modal
 *  - Scrollable project list
 *  - Project edit / delete actions per item
 *
 * All state (sidebarOpen, activeProjectId, projects list) comes from Redux.
 */

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Video, Plus, Pencil, Trash2 } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import {
  selectAllProjects,
  selectActiveProject,
  setActiveProject,
} from '@/store/slices/projectsSlice'
import {
  selectSidebarOpen,
  closeSidebar,
  openModal,
  setDefaultPromptType,
} from '@/store/slices/uiSlice'
import { cn, formatRelativeTime } from '@/lib/utils'

export default function Sidebar() {
  const dispatch = useAppDispatch()
  const pathname = usePathname()
  const projects = useAppSelector(selectAllProjects)
  const activeProject = useAppSelector(selectActiveProject)
  const sidebarOpen = useAppSelector(selectSidebarOpen)
  const overlayRef = useRef<HTMLDivElement>(null)

  // Close sidebar on route change (mobile)
  useEffect(() => {
    dispatch(closeSidebar())
  }, [pathname, dispatch])

  // Close on Escape key
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') dispatch(closeSidebar())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch])

  function handleNewProject() {
    dispatch(openModal({ modal: 'project' }))
  }

  function handleEditProject(e: React.MouseEvent, id: string) {
    e.preventDefault()
    e.stopPropagation()
    dispatch(openModal({ modal: 'project', editingId: id }))
  }

  function handleDeleteProject(e: React.MouseEvent, id: string) {
    e.preventDefault()
    e.stopPropagation()
    dispatch(openModal({ modal: 'deleteProject', editingId: id }))
  }

  // Determine the active project from the URL when no redux activeProjectId
  function isProjectActive(id: string) {
    return pathname.includes(`/projects/${id}`)
  }

  return (
    <>
      {/* ── Mobile overlay ─────────────────────────────────────────────────── */}
      <div
        ref={overlayRef}
        onClick={() => dispatch(closeSidebar())}
        className={cn(
          'fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 md:hidden',
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
      />

      {/* ── Sidebar panel ──────────────────────────────────────────────────── */}
      <aside
        className={cn(
          // Base
          'flex flex-col z-50 h-screen flex-shrink-0',
          'border-r transition-transform duration-300 ease-in-out',
          // Desktop: always visible, part of flow
          'md:relative md:translate-x-0 md:w-64',
          // Mobile: fixed drawer
          'fixed top-0 left-0 w-72',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        style={{
          background: 'rgb(17 17 24)',
          borderColor: 'rgb(28 28 44)',
        }}
      >
        {/* ── Logo ─────────────────────────────────────────────────────────── */}
        <div
          className="flex items-center gap-3 px-5 py-5 flex-shrink-0"
          style={{ borderBottom: '1px solid rgb(28 28 44)' }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgb(124 92 252)' }}
          >
            <Video className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-syne font-black text-[0.95rem] leading-tight">
              PromptForge
            </div>
            <div
              className="font-mono text-[0.58rem] tracking-widest uppercase mt-0.5"
              style={{ color: 'rgb(107 107 130)' }}
            >
              AI Video Toolkit
            </div>
          </div>
        </div>

        {/* ── New Project button ────────────────────────────────────────────── */}
        <div className="px-3 py-3 flex-shrink-0">
          <button
            onClick={handleNewProject}
            className={cn(
              'w-full flex items-center justify-center gap-2',
              'py-2.5 rounded-lg font-syne font-semibold text-sm text-white',
              'transition-all duration-200',
              'hover:brightness-110 hover:-translate-y-px',
              'active:translate-y-0',
            )}
            style={{
              background: 'rgb(124 92 252)',
              boxShadow: '0 0 0 0 rgba(124,92,252,0)',
            }}
            onMouseEnter={(e) => {
              ;(e.currentTarget as HTMLButtonElement).style.boxShadow =
                '0 4px 18px rgba(124,92,252,0.35)'
            }}
            onMouseLeave={(e) => {
              ;(e.currentTarget as HTMLButtonElement).style.boxShadow = 'none'
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Project
          </button>
        </div>

        {/* ── Project list ──────────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-2 pb-4">
          <div
            className="font-mono text-[0.58rem] tracking-widest uppercase px-2 py-2"
            style={{ color: 'rgb(107 107 130)' }}
          >
            Projects
          </div>

          {projects.length === 0 ? (
            <p
              className="text-xs text-center py-6 px-3"
              style={{ color: 'rgb(107 107 130)' }}
            >
              No projects yet
            </p>
          ) : (
            <nav className="space-y-1">
              {projects.map((project) => {
                const active = isProjectActive(project.id)
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    onClick={() => dispatch(setActiveProject(project.id))}
                    className={cn(
                      'group flex items-start justify-between gap-2 w-full',
                      'px-3 py-3 rounded-lg transition-all duration-150',
                      'border',
                      active
                        ? 'border-[rgba(124,92,252,0.5)] bg-[rgba(124,92,252,0.08)]'
                        : 'border-transparent hover:border-[rgba(124,92,252,0.25)] hover:bg-[rgba(124,92,252,0.04)]',
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div
                        className={cn(
                          'font-syne font-semibold text-[0.875rem] truncate leading-snug',
                          active ? 'text-white' : 'text-[rgb(232,232,240)]',
                        )}
                      >
                        {project.name}
                      </div>
                      {project.description && (
                        <div
                          className="text-[0.72rem] truncate mt-0.5"
                          style={{ color: 'rgb(107 107 130)' }}
                        >
                          {project.description}
                        </div>
                      )}
                      <div
                        className="font-mono text-[0.62rem] mt-1.5"
                        style={{ color: 'rgb(107 107 130)' }}
                      >
                        {project.characterCount ?? 0} char
                        {project.characterCount !== 1 ? 's' : ''} ·{' '}
                        {formatRelativeTime(project.updatedAt)}
                      </div>
                    </div>

                    {/* Edit / Delete — only visible on hover */}
                    <div
                      className={cn(
                        'flex items-center gap-0.5 flex-shrink-0 mt-0.5',
                        'opacity-0 group-hover:opacity-100 transition-opacity duration-150',
                      )}
                    >
                      <button
                        onClick={(e) => handleEditProject(e, project.id)}
                        title="Edit project"
                        className={cn(
                          'p-1.5 rounded-md transition-colors duration-150',
                          'text-[rgb(107,107,130)] hover:text-white',
                          'hover:bg-white/5',
                        )}
                      >
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => handleDeleteProject(e, project.id)}
                        title="Delete project"
                        className={cn(
                          'p-1.5 rounded-md transition-colors duration-150',
                          'text-[rgb(107,107,130)] hover:text-[rgb(255,77,109)]',
                          'hover:bg-[rgba(255,77,109,0.08)]',
                        )}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </Link>
                )
              })}
            </nav>
          )}
        </div>

        {/* ── Footer ───────────────────────────────────────────────────────── */}
        <div
          className="px-5 py-3 flex-shrink-0"
          style={{ borderTop: '1px solid rgb(28 28 44)' }}
        >
          <span
            className="font-mono text-[0.62rem]"
            style={{ color: 'rgb(107 107 130)' }}
          >
            v0.1.0 · PromptForge
          </span>
        </div>
      </aside>
    </>
  )
}