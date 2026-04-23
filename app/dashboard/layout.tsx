import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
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

  const firstName = 'there'
  let firstDealProgram: string | null = null

  if (profile) {
    const deals = await getDealsForContact(profile.hubspot_contact_id)
    if (deals.length > 0) firstDealProgram = deals[0].program
  }

  return (
    <div style={{ background: '#fff', display: 'grid', gridTemplateColumns: '260px 1fr', minHeight: 'calc(100vh - 136px)' }}>
      <DashboardSidebar firstName={firstName} programSlug={firstDealProgram} />
      {children}
    </div>
  )
}
