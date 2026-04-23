import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContact } from '@/lib/hubspot/contacts'
import { getProgramConfig } from '@/lib/config/programs'
import { MatchProgress } from '@/components/dashboard/MatchProgress'
import { NextActionPanel } from '@/components/dashboard/NextActionPanel'
import { AssessmentButton } from '@/components/dashboard/AssessmentButton'
import { ProfileForm } from '@/components/dashboard/ProfileForm'
import type { ProgramSlug } from '@/lib/types'

interface Props {
  params: { program: string }
}

export default async function ApplicationDetailPage({ params }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  let programConfig
  try {
    programConfig = getProgramConfig(params.program as ProgramSlug)
  } catch {
    notFound()
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/dashboard')

  const [deals, contact] = await Promise.all([
    getDealsForContact(profile.hubspot_contact_id),
    getContact(profile.hubspot_contact_id),
  ])

  const deal = deals.find((d) => d.program === params.program)
  if (!deal) redirect('/dashboard')

  const showAssessment = !!deal.brainsFirstUrl

  return (
    <main style={{ padding: '48px 48px 96px' }}>
      <a href="/dashboard" style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}>
        ← back to overview
      </a>

      <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 32 }}>
        {programConfig.name.toLowerCase()}
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <NextActionPanel stageDisplay={deal.stageDisplay} />

        {showAssessment && <AssessmentButton url={deal.brainsFirstUrl!} />}

        <MatchProgress stageDisplay={deal.stageDisplay} />

        <section>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 22, letterSpacing: '-0.02em', marginBottom: 16 }}>your profile</h2>
          <ProfileForm contact={contact} />
        </section>
      </div>
    </main>
  )
}
