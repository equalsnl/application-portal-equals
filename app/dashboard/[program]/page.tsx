import Link from 'next/link'
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContactProperties } from '@/lib/hubspot/contacts'
import { getFormFields, isFieldEditable } from '@/lib/hubspot/forms'
import { isFieldVisible } from '@/lib/hubspot/field-visibility'
import { getProgramConfig } from '@/lib/config/programs'
import { getStageDisplay } from '@/lib/hubspot/stage-map'
import { NextStepBanner } from '@/components/dashboard/NextStepBanner'
import { ApplicationTimeline } from '@/components/dashboard/ApplicationTimeline'
import { StatusPill } from '@/components/dashboard/StatusPill'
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
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/dashboard')

  // Stage preview — restricted to internal/test accounts
  const PREVIEW_EMAILS = new Set(['isaura@equals.nl', 'isaurraac@gmail.com', 'isauraalexandra@hotmail.com'])
  const canPreview = PREVIEW_EMAILS.has(user.email ?? '')
  const previewStageId = canPreview ? (searchParams.stage ?? null) : null
  const previewStage = previewStageId ? getStageDisplay(previewStageId) : null

  const deals = await getDealsForContact(profile.hubspot_contact_id)
  const deal = deals.find((d) => d.program === params.program)
  if (!deal && !previewStage) redirect('/dashboard')

  const lang = programConfig.language
  const isNl = lang === 'nl'
  const isDenied = previewStage ? !!previewStage.denied : !!deal!.stageDisplay.denied

  const rawStageDisplay = previewStage ?? deal!.stageDisplay
  const stageDisplay = {
    ...rawStageDisplay,
    nextAction: rawStageDisplay.nextAction.replace('{programName}', programConfig.name.toLowerCase()),
  }

  // Determine form submission status and profile completeness from HubSpot field values.
  // Deals are created at signup (before form submission), so field values are the only
  // reliable signal for whether the form has actually been filled in.
  let hasSubmittedForm = !!previewStage // preview always counts as submitted
  let isProfileIncomplete = false
  try {
    const formFields = await getFormFields(programConfig.hubspotFormId)
    if (formFields.length > 0) {
      const fieldValues = await getContactProperties(
        profile.hubspot_contact_id,
        formFields.map((f) => f.name)
      )
      hasSubmittedForm = previewStage
        ? !previewStage.denied
        : Object.values(fieldValues).some((v) => typeof v === 'string' && !!v.trim())
      if (hasSubmittedForm && !isDenied) {
        isProfileIncomplete = formFields.some(
          (f) => f.required
            && isFieldVisible(f.name, params.program, fieldValues)
            && isFieldEditable(f, fieldValues[f.name] ?? '')
            && !fieldValues[f.name]?.trim()
        )
      }
    }
  } catch {
    // Non-critical — fall back to showing real stage
    hasSubmittedForm = !previewStage || !previewStage.denied
  }

  const incompleteStage = isNl ? INCOMPLETE_STAGE_NL : INCOMPLETE_STAGE_EN
  const activeStage = hasSubmittedForm ? stageDisplay : incompleteStage
  const stageLabel = isNl && isDenied ? 'geen match' : activeStage.label
  const showBanner = isProfileIncomplete && !isDenied

  return (
    <main className="dash-main">
      {deals.length > 1 && (
        <a href="/dashboard" style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}>
          {isNl ? '← terug naar alle aanmeldingen' : '← back to all applications'}
        </a>
      )}

      <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
        {isNl ? 'jouw aanmelding' : 'your application'}
      </span>
      <h1
        className="first-letter-italic dash-h1"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.0 }}
      >
        {programConfig.name.toLowerCase()}.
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
        <>
          {showBanner && (
            <Link
              href={`/dashboard/${params.program}/application`}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                padding: '16px 20px',
                marginBottom: 28,
                background: '#FEE937',
                color: 'var(--eq-blue)',
                textDecoration: 'none',
                fontSize: 14,
                gap: 12,
                flexWrap: 'wrap' as const,
              }}
            >
              <span>
                <strong style={{ fontWeight: 600 }}>
                  {isNl ? 'je profiel is niet compleet.' : 'your profile is incomplete.'}
                </strong>
                {' '}
                {isNl
                  ? 'het invullen van de ontbrekende velden helpt ons de juiste match voor jou te vinden.'
                  : 'filling in the missing fields helps us find the right match for you.'}
              </span>
              <span style={{ whiteSpace: 'nowrap', opacity: 0.75 }}>
                {isNl ? 'vul je profiel in →' : 'complete your profile →'}
              </span>
            </Link>
          )}

          <NextStepBanner deal={{ ...deal!, stageDisplay: activeStage }} lang={lang} />

          {hasSubmittedForm ? (
            <div className="dash-grid-2col">
              <div>
                <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
                  {isNl ? 'jouw voortgang' : 'your progress'}
                </span>
                <ApplicationTimeline
                  stageId={deal!.stageId}
                  lang={lang}
                  stageHistory={deal!.stageHistory}
                />
              </div>

              <aside>
                <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
                  {isNl ? 'aanmelding details' : 'application details'}
                </span>
                <div style={{
                  background: '#fff',
                  border: '1px solid #E7E3D8',
                  padding: 28,
                  marginTop: 14,
                }}>
                  <div style={{ display: 'grid', gap: 14, fontSize: 14 }}>
                    <div>
                      <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>
                        status
                      </div>
                      <StatusPill label={stageLabel} />
                    </div>
                    <div>
                      <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>
                        {isNl ? 'programma' : 'programme'}
                      </div>
                      <span>{programConfig.name.toLowerCase()}</span>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>
                        {isNl ? 'fase' : 'stage'}
                      </div>
                      <span>{stageLabel}</span>
                    </div>
                  </div>

                  {(stageDisplay.hasScreeningCall || stageDisplay.hasBooking || (deal!.brainsFirstUrl && !isDenied)) && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20, paddingTop: 20, borderTop: '1px solid #E7E3D8' }}>
                      {stageDisplay.hasScreeningCall && programConfig.screeningCallUrl && (
                        <Link
                          href={programConfig.screeningCallUrl}
                          style={{
                            display: 'block', textAlign: 'center', padding: '11px 16px',
                            border: '1px solid var(--eq-blue)', background: 'var(--eq-blue)',
                            color: '#fff', fontSize: 13, textDecoration: 'none',
                            fontFamily: 'var(--font-sans)',
                          }}
                        >
                          {isNl ? 'plan je belafspraak →' : 'schedule a screening call →'}
                        </Link>
                      )}
                      {stageDisplay.hasBooking && programConfig.intakeBookingUrl && (
                        <Link
                          href={programConfig.intakeBookingUrl}
                          style={{
                            display: 'block', textAlign: 'center', padding: '11px 16px',
                            border: '1px solid var(--eq-blue)', background: 'var(--eq-blue)',
                            color: '#fff', fontSize: 13, textDecoration: 'none',
                            fontFamily: 'var(--font-sans)',
                          }}
                        >
                          {isNl ? 'plan je intake →' : 'book your intake →'}
                        </Link>
                      )}
                      {deal!.brainsFirstUrl && !isDenied && (
                        <a
                          href={deal!.brainsFirstUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'block', textAlign: 'center', padding: '11px 16px',
                            border: '1px solid #FEE937', background: '#FEE937',
                            color: 'var(--eq-blue)', fontSize: 13, textDecoration: 'none',
                            fontFamily: 'var(--font-sans)', fontWeight: 600,
                          }}
                        >
                          {isNl ? 'start je assessment →' : 'start your assessment →'}
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <Link
                  href={`/dashboard/${params.program}/application`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    marginTop: 14,
                    padding: '13px 22px',
                    border: '1px solid var(--eq-blue)',
                    background: 'transparent',
                    color: 'var(--eq-blue)',
                    fontSize: 14,
                    textDecoration: 'none',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {isNl ? 'bekijk aanmelding →' : 'view full application →'}
                </Link>
              </aside>
            </div>
          ) : (
            <Link
              href={`/dashboard/${params.program}/application`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                marginTop: 8,
                fontSize: 14,
                color: 'var(--eq-blue)',
                textDecoration: 'none',
                borderBottom: '1px solid var(--eq-blue)',
                paddingBottom: 1,
              }}
            >
              {isNl ? 'vul je aanmelding in →' : 'complete your application →'}
            </Link>
          )}
        </>
      )}
    </main>
  )
}
