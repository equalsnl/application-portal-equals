import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getProgramConfig } from '@/lib/config/programs'
import { getStageDisplay } from '@/lib/hubspot/stage-map'
import { MatchProgress } from '@/components/dashboard/MatchProgress'
import { NextActionPanel } from '@/components/dashboard/NextActionPanel'
import { AssessmentButton } from '@/components/dashboard/AssessmentButton'
import { DenialView } from '@/components/dashboard/DenialView'
import type { ProgramSlug } from '@/lib/types'

interface Props {
  params: { program: string }
  searchParams: { stage?: string }
}

export default async function ApplicationDetailPage({ params, searchParams }: Props) {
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

  // Stage preview — restricted to internal/test accounts
  // Must be checked before the deal guard so preview works without a real deal
  const PREVIEW_EMAILS = new Set(['isaura@equals.nl', 'isaurraac@gmail.com', 'isauraalexandra@hotmail.com'])
  const canPreview = PREVIEW_EMAILS.has(user.email ?? '')
  const previewStageId = canPreview ? (searchParams.stage ?? null) : null
  const previewStage = previewStageId ? getStageDisplay(previewStageId) : null

  const deals = await getDealsForContact(profile.hubspot_contact_id)
  const deal = deals.find((d) => d.program === params.program)
  if (!deal && !previewStage) redirect('/dashboard')

  const isDenied = previewStage ? !!previewStage.denied : !!deal!.stageDisplay.denied

  // Replace {programName} placeholder in stage text.
  // Deals are created by a HubSpot workflow on form submission, so if a deal
  // exists the form has been submitted — always show the real stage.
  const rawStageDisplay = previewStage ?? deal!.stageDisplay
  const stageDisplay = {
    ...rawStageDisplay,
    nextAction: rawStageDisplay.nextAction.replace('{programName}', programConfig.name.toLowerCase()),
  }

  const lang = programConfig.language
  const showAssessment = !isDenied && !!deal?.brainsFirstUrl

  return (
    <main className="dash-main">
      {deals.length > 1 && (
        <a href="/dashboard" style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}>
          {lang === 'nl' ? '← terug naar alle aanmeldingen' : '← back to all applications'}
        </a>
      )}

      <h1 className="dash-h1" style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, letterSpacing: '-0.02em' }}>
        {programConfig.name.toLowerCase()}
      </h1>

      {canPreview && deal && (
        <div style={{ background: '#E8F4FD', border: '1px solid #90CAF9', borderRadius: 4, padding: '8px 14px', marginBottom: 16, fontSize: 12, color: '#1565C0', fontFamily: 'monospace' }}>
          debug (internal only) — deal stage id: <strong>{deal.stageId}</strong>
        </div>
      )}

      {previewStage && (
        <div style={{ background: '#FFF3CD', border: '1px solid #FFC107', borderRadius: 4, padding: '10px 16px', marginBottom: 24, fontSize: 13, color: '#856404', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>⚠️</span>
          <span><strong>preview mode</strong> — showing stage: <code style={{ background: 'rgba(0,0,0,0.08)', padding: '1px 5px', borderRadius: 3 }}>{previewStageId}</code> ({previewStage.label}). only visible to authorised accounts.</span>
        </div>
      )}

      {isDenied ? (
        <DenialView
          currentProgram={params.program as ProgramSlug}
          programName={programConfig.name.toLowerCase()}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <NextActionPanel
            stageDisplay={stageDisplay}
            lang={lang}
            bookingUrl={stageDisplay.hasBooking ? programConfig.intakeBookingUrl : undefined}
            screeningCallUrl={stageDisplay.hasScreeningCall ? programConfig.screeningCallUrl : undefined}
          />

          {showAssessment && <AssessmentButton url={deal!.brainsFirstUrl!} lang={lang} />}

          <MatchProgress stageDisplay={stageDisplay} lang={lang} />

          <a
            href={`/dashboard/${params.program}/application`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: 14,
              color: 'var(--eq-blue)',
              textDecoration: 'none',
              borderBottom: '1px solid var(--eq-blue)',
              alignSelf: 'flex-start',
              paddingBottom: 1,
            }}
          >
            {lang === 'nl' ? 'bekijk aanmelding →' : 'view your application →'}
          </a>
        </div>
      )}
    </main>
  )
}
