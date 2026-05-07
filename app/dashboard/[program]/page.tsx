import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContactProperties } from '@/lib/hubspot/contacts'
import { getFormFields, isFormSubmissionField } from '@/lib/hubspot/forms'
import { getProgramConfig } from '@/lib/config/programs'
import { getStageDisplay } from '@/lib/hubspot/stage-map'
import { MatchProgress } from '@/components/dashboard/MatchProgress'
import { NextActionPanel } from '@/components/dashboard/NextActionPanel'
import { AssessmentButton } from '@/components/dashboard/AssessmentButton'
import { ApplicationFields } from '@/components/dashboard/ApplicationFields'
import { HubSpotFormEmbed } from '@/components/dashboard/HubSpotFormEmbed'
import { DenialView } from '@/components/dashboard/DenialView'
import type { ProgramSlug, StageDisplay } from '@/lib/types'

interface Props {
  params: { program: string }
  searchParams: { stage?: string }
}

const INCOMPLETE_STAGE_EN: StageDisplay = {
  label: 'complete your profile',
  nextAction: 'your profile is not complete yet. we can only review your application once your profile is complete.',
  matchPercent: 0,
}

const INCOMPLETE_STAGE_NL: StageDisplay = {
  label: 'vul je profiel in',
  nextAction: 'je profiel is nog niet compleet. we kunnen je aanmelding pas beoordelen zodra je profiel compleet is.',
  matchPercent: 0,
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
    .select('hubspot_contact_id, form_submitted_programs')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/dashboard')

  // Stage preview — restricted to internal/test accounts
  // Must be checked before the deal guard so preview works without a real deal
  const PREVIEW_EMAILS = new Set(['isaura@equals.nl', 'isaurraac@gmail.com', 'isauraalexandra@hotmail.com'])
  const canPreview = PREVIEW_EMAILS.has(user.email ?? '')
  const previewStageId = canPreview ? (searchParams.stage ?? null) : null
  const previewStage = previewStageId ? getStageDisplay(previewStageId) : null

  const [deals, formFieldsResult] = await Promise.all([
    getDealsForContact(profile.hubspot_contact_id),
    getFormFields(programConfig.hubspotFormId)
      .then((f) => ({ ok: true as const, fields: f }))
      .catch((err: unknown) => ({ ok: false as const, error: String(err) })),
  ])

  const deal = deals.find((d) => d.program === params.program)
  if (!deal && !previewStage) redirect('/dashboard')

  const isDenied = previewStage ? !!previewStage.denied : !!deal!.stageDisplay.denied
  const formFields = formFieldsResult.ok ? formFieldsResult.fields : []
  const formFieldsError = formFieldsResult.ok ? null : formFieldsResult.error

  const fieldValues = !isDenied && formFields.length > 0
    ? await getContactProperties(profile.hubspot_contact_id, formFields.map((f) => f.name)).catch(() => ({}))
    : {}

  // Form is considered submitted if the portal explicitly recorded the submission,
  // OR (as fallback for contacts who applied via the website) if any substantive
  // HubSpot property has a value.
  const values = fieldValues as Record<string, string>
  const submittedPrograms: string[] = profile.form_submitted_programs ?? []
  const hasSubmittedForm = previewStage
    ? !previewStage.denied  // preview: show fields for non-denied stages
    : submittedPrograms.includes(params.program) ||
      formFields.some((f) => isFormSubmissionField(f) && values[f.name]?.trim())

  // Replace {programName} placeholder in stage text
  const rawStageDisplay = previewStage ?? deal!.stageDisplay
  const stageDisplay = {
    ...rawStageDisplay,
    nextAction: rawStageDisplay.nextAction.replace('{programName}', programConfig.name.toLowerCase()),
  }

  const lang = programConfig.language
  const incompleteStage = lang === 'nl' ? INCOMPLETE_STAGE_NL : INCOMPLETE_STAGE_EN
  const activeStage = hasSubmittedForm ? stageDisplay : incompleteStage

  const showAssessment = !isDenied && !!deal?.brainsFirstUrl
  const portalId = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID ?? ''

  return (
    <main className="dash-main">
      <a href="/dashboard" style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}>
        {lang === 'nl' ? '← terug naar overzicht' : '← back to overview'}
      </a>

      <h1 className="dash-h1" style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, letterSpacing: '-0.02em' }}>
        {programConfig.name.toLowerCase()}
      </h1>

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
            stageDisplay={activeStage}
            lang={lang}
            bookingUrl={stageDisplay.hasBooking ? programConfig.intakeBookingUrl : undefined}
            screeningCallUrl={stageDisplay.hasScreeningCall ? programConfig.screeningCallUrl : undefined}
          />

          {showAssessment && <AssessmentButton url={deal!.brainsFirstUrl!} lang={lang} />}

          <MatchProgress stageDisplay={activeStage} lang={lang} />

          <section>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 22, letterSpacing: '-0.02em', marginBottom: 16 }}>
              {lang === 'nl' ? 'jouw aanmelding' : 'your application'}
            </h2>
            {!hasSubmittedForm && !formFieldsError && portalId ? (
              <HubSpotFormEmbed
                portalId={portalId}
                formId={programConfig.hubspotFormId}
                email={user.email!}
                programSlug={params.program}
                lang={lang}
              />
            ) : formFieldsError ? (
              <p style={{ fontSize: 13, color: '#C0392B', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                could not load form fields: {formFieldsError}
              </p>
            ) : (
              <ApplicationFields
                contactId={profile.hubspot_contact_id}
                fields={formFields}
                values={fieldValues}
                programSlug={params.program}
              />
            )}
          </section>
        </div>
      )}
    </main>
  )
}
