import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContact } from '@/lib/hubspot/contacts'
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar'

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

  if (profile) {
    const [contact, deals] = await Promise.all([
      getContact(profile.hubspot_contact_id).catch(() => null),
      getDealsForContact(profile.hubspot_contact_id),
    ])
    if (contact?.firstName) firstName = contact.firstName
    if (deals.length > 0) {
      firstDealProgram = deals[0].program
      try {
        const { getProgramConfig } = await import('@/lib/config/programs')
        const config = getProgramConfig(deals[0].program as import('@/lib/types').ProgramSlug)
        showExam = config.showExam ?? false
      } catch { /* unknown program */ }
    }
  }

  return (
    <div style={{ background: '#fff', display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: 'calc(100vh - 136px)' }}>
      <DashboardSidebar firstName={firstName} programSlug={firstDealProgram} showExam={showExam} />
      {children}
    </div>
  )
}
