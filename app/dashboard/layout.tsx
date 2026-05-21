import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContact } from '@/lib/hubspot/contacts'
import { DashboardLayoutClient } from './DashboardLayoutClient'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  let firstName = 'there'
  let firstDealProgram: string | null = null
  let showExam = false
  let dealsCount = 0

  if (profile) {
    const [contact, deals] = await Promise.all([
      getContact(profile.hubspot_contact_id).catch(() => null),
      getDealsForContact(profile.hubspot_contact_id),
    ])
    dealsCount = deals.length
    if (contact?.firstName) firstName = contact.firstName
    if (deals.length === 1) {
      firstDealProgram = deals[0].program
      try {
        const { getProgramConfig } = await import('@/lib/config/programs')
        const config = getProgramConfig(deals[0].program as import('@/lib/types').ProgramSlug)
        showExam = config.showExam ?? false
      } catch { /* unknown program */ }
    } else if (deals.length > 1) {
      // Multiple applications — don't bind sidebar to a single programme.
      // programSlug stays null so "my application" links back to the overview.
      // Show exam tab if any of the candidate's programmes requires it.
      try {
        const { getProgramConfig } = await import('@/lib/config/programs')
        showExam = deals.some((d) => {
          try { return getProgramConfig(d.program as import('@/lib/types').ProgramSlug).showExam ?? false }
          catch { return false }
        })
      } catch { /* non-critical */ }
    }
  }

  return (
    <DashboardLayoutClient
      firstName={firstName}
      programSlug={firstDealProgram}
      showExam={showExam}
      isMultiApp={dealsCount > 1}
    >
      {children}
    </DashboardLayoutClient>
  )
}
