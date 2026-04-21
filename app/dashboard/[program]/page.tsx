import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContact } from '@/lib/hubspot/contacts'
import { getProgramConfig } from '@/lib/config/programs'
import { ProgressTracker } from '@/components/dashboard/ProgressTracker'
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

  const showAssessment =
    deal.stageId === 'complete_assessment' && deal.brainsFirstUrl

  return (
    <main className="min-h-screen px-4 py-10 max-w-lg mx-auto">
      <a href="/dashboard" className="text-sm text-gray-500 mb-6 block">
        Back to all applications
      </a>

      <h1 className="text-2xl font-semibold mb-6">{programConfig.name}</h1>

      <div className="flex flex-col gap-6">
        <NextActionPanel stageDisplay={deal.stageDisplay} />

        {showAssessment && <AssessmentButton url={deal.brainsFirstUrl!} />}

        <section>
          <h2 className="text-lg font-semibold mb-4">Progress</h2>
          <ProgressTracker currentStageId={deal.stageId} />
        </section>

        <section>
          <h2 className="text-lg font-semibold mb-4">Your profile</h2>
          <ProfileForm contact={contact} />
        </section>
      </div>
    </main>
  )
}
