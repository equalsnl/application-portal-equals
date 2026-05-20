'use client'

import { usePathname } from 'next/navigation'
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar'

interface Props {
  firstName: string
  programSlug: string | null
  showExam: boolean
  isMultiApp: boolean
  children: React.ReactNode
}

// Subpaths that are not programme slugs
const NON_PROGRAMME_SUBPATHS = new Set(['exam', 'profile'])

export function DashboardLayoutClient({ firstName, programSlug, showExam, isMultiApp, children }: Props) {
  const pathname = usePathname()

  // For multi-app users on a programme page (e.g. /dashboard/dutch-it), extract the
  // active slug from the path so the sidebar links point to the right programme.
  // On /dashboard, /dashboard/exam, /dashboard/profile the resolved slug is null.
  const activeProgramSlug: string | null = (() => {
    if (!isMultiApp) return programSlug
    const sub = pathname.split('/')[2]   // '' | 'dutch-it' | 'exam' | 'profile' | undefined
    if (sub && !NON_PROGRAMME_SUBPATHS.has(sub)) return sub
    return null
  })()

  // Multi-application overview has no sidebar — it's per-programme only
  const showSidebar = !isMultiApp || pathname !== '/dashboard'

  if (!showSidebar) {
    return (
      <div className="bg-white" style={{ minHeight: 'calc(100vh - 136px)' }}>
        {children}
      </div>
    )
  }

  return (
    <div className="bg-white md:grid md:grid-cols-[260px_1fr]" style={{ minHeight: 'calc(100vh - 136px)' }}>
      <DashboardSidebar
        firstName={firstName}
        programSlug={activeProgramSlug}
        showExam={showExam}
        isMultiApp={isMultiApp}
      />
      {children}
    </div>
  )
}
