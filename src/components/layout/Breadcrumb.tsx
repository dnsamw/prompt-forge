'use client'

/**
 * components/layout/Breadcrumb.tsx
 *
 * Derives the breadcrumb trail from the current URL path + Redux store data,
 * so it never needs explicit "set breadcrumb" calls from page components.
 *
 * Segments resolved:
 *   /dashboard                          → Dashboard
 *   /projects/[id]                      → {project.name}
 *   /projects/[id]/characters/[id]      → {project.name} › {character.name}
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { useAppSelector } from '@/store/hooks'
import { selectAllProjects } from '@/store/slices/projectsSlice'
import { selectActiveCharacter } from '@/store/slices/charactersSlice'

interface Crumb {
  label: string
  href?: string
}

export default function Breadcrumb() {
  const pathname = usePathname()
  const projects = useAppSelector(selectAllProjects)
  const activeCharacter = useAppSelector(selectActiveCharacter)

  const crumbs = buildCrumbs(pathname, projects, activeCharacter?.name ?? null)

  if (crumbs.length === 0) return null

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 min-w-0">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1
        return (
          <div key={i} className="flex items-center gap-1 min-w-0">
            {i > 0 && (
              <ChevronRight
                className="w-3.5 h-3.5 flex-shrink-0"
                style={{ color: 'rgb(107 107 130)' }}
              />
            )}
            {isLast || !crumb.href ? (
              <span
                className={[
                  'font-syne font-semibold text-sm truncate',
                  isLast ? 'text-white' : '',
                ].join(' ')}
                style={!isLast ? { color: 'rgb(107 107 130)' } : {}}
              >
                {crumb.label}
              </span>
            ) : (
              <Link
                href={crumb.href}
                className={[
                  'font-syne text-sm truncate transition-colors duration-150',
                  'hover:text-white',
                ].join(' ')}
                style={{ color: 'rgb(107 107 130)' }}
              >
                {crumb.label}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}

// ─── Crumb builder ────────────────────────────────────────────────────────────

function buildCrumbs(
  pathname: string,
  projects: Array<{ id: string; name: string }>,
  characterName: string | null,
): Crumb[] {
  const crumbs: Crumb[] = []

  // /dashboard
  if (pathname === '/dashboard') {
    crumbs.push({ label: 'Dashboard' })
    return crumbs
  }

  // /projects/[projectId]/...
  const projectMatch = pathname.match(/\/projects\/([^/]+)/)
  if (projectMatch) {
    const projectId = projectMatch[1]
    const project = projects.find((p) => p.id === projectId)
    const projectName = project?.name ?? 'Project'

    // /projects/[projectId]/characters/[characterId]
    const isCharPage = pathname.includes('/characters/')

    crumbs.push({
      label: projectName,
      href: isCharPage ? `/projects/${projectId}` : undefined,
    })

    if (isCharPage && characterName) {
      crumbs.push({ label: characterName })
    }

    return crumbs
  }

  return crumbs
}