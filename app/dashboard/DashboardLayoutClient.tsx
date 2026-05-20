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

export function DashboardLayoutClient({ firstName, programSlug, showExam, isMultiApp, children }: Props) {
  const pathname = usePathname()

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
      <DashboardSidebar firstName={firstName} programSlug={programSlug} showExam={showExam} />
      {children}
    </div>
  )
}
