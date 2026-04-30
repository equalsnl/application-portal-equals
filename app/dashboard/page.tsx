import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContact, getContactProperties } from '@/lib/hubspot/contacts'
import { getFormFields, isFormSubmissionField, isFieldEditable } from '@/lib/hubspot/forms'
import { getProgramConfig } from '@/lib/config/programs'
import { NextStepBanner } from '@/components/dashboard/NextStepBanner'
import { ApplicationTimeline } from '@/components/dashboard/ApplicationTimeline'
import { StatusPill } from '@/components/dashboard/StatusPill'
import type { ProgramSlug, StageDisplay } from '@/lib/types'

const NL_PROGRAMS = new Set<string>(['equals-in-tech'])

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

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return (
      <main style={{ padding: '48px 48px 96px' }}>
        <p style={{ color: 'var(--eq-blue)', opacity: 0.7 }}>
          no application found yet.{' '}
          <Link href="/apply" style={{ color: 'var(--eq-blue)', borderBottom: '1px solid var(--eq-blue)' }}>
            apply now →
          </Link>
        </p>
      </main>
    )
  }

  const [deals, contact] = await Promise.all([
    getDealsForContact(profile.hubspot_contact_id),
    getContact(profile.hubspot_contact_id).catch(() => null),
  ])

  const firstName = contact?.firstName ?? 'there'

  if (deals.length === 0) {
    return (
      <main style={{ padding: '48px 48px 96px' }}>
        <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
          welcome back
        </span>
        <h1
          className="first-letter-italic"
          style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 48, margin: '10px 0 32px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
        >
          hi {firstName}.
        </h1>
        <p style={{ color: 'var(--eq-blue)', opacity: 0.7 }}>
          your application is being processed — check back in a moment. or{' '}
          <Link href="/apply" style={{ color: 'var(--eq-blue)', borderBottom: '1px solid var(--eq-blue)' }}>
            apply to a programme →
          </Link>
        </p>
      </main>
    )
  }

  const deal = deals[0]
  const lang: 'nl' | 'en' = NL_PROGRAMS.has(deal.program) ? 'nl' : 'en'
  const isNl = lang === 'nl'
  const programName = deal.program.replace(/-/g, ' ')

  // Fetch form fields + contact values to determine profile completeness and submission status
  let hasSubmittedForm = false
  let isProfileIncomplete = false
  let programConfig = null
  try {
    programConfig = getProgramConfig(deal.program as ProgramSlug)
    const formFields = await getFormFields(programConfig.hubspotFormId)
    if (formFields.length > 0) {
      const fieldValues = await getContactProperties(
        profile.hubspot_contact_id,
        formFields.map((f) => f.name)
      )
      hasSubmittedForm = formFields.some(
        (f) => isFormSubmissionField(f) && fieldValues[f.name]?.trim()
      )
      isProfileIncomplete = formFields.some(
        (f) => f.required && isFieldEditable(f, fieldValues[f.name] ?? '') && !fieldValues[f.name]?.trim()
      )
    }
  } catch {
    // Non-critical — don't break the page if this fails
  }

  const activeStageDisplay = hasSubmittedForm
    ? deal.stageDisplay
    : (isNl ? INCOMPLETE_STAGE_NL : INCOMPLETE_STAGE_EN)

  const stageLabel = isNl && deal.stageDisplay.denied
    ? 'geen match'
    : activeStageDisplay.label

  const showBanner = (!hasSubmittedForm || isProfileIncomplete) && !deal.stageDisplay.denied

  return (
    <main style={{ padding: '48px 48px 96px' }}>
      {/* eyebrow + heading */}
      <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
        {isNl ? 'welkom terug' : 'welcome back'}
      </span>
      <h1
        className="first-letter-italic"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 48, margin: '10px 0 32px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
      >
        hi {firstName}.
      </h1>

      {/* complete your profile / profile incomplete banner */}
      {showBanner && (
        <Link
          href={`/dashboard/${deal.program}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            marginBottom: 28,
            background: '#FEE937',
            color: 'var(--eq-blue)',
            textDecoration: 'none',
            fontSize: 14,
            gap: 16,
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

      {/* next step banner */}
      <NextStepBanner deal={{ ...deal, stageDisplay: activeStageDisplay }} lang={lang} />

      {/* two-col grid: timeline + details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 36 }}>
        {/* application timeline */}
        <div>
          <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
            {isNl ? 'jouw voortgang' : 'your progress'}
          </span>
          <ApplicationTimeline
            stageId={deal.stageId}
            lang={lang}
            stageHistory={deal.stageHistory}
          />
        </div>

        {/* application details card */}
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
                <span>{programName}</span>
              </div>
              <div>
                <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>
                  {isNl ? 'fase' : 'stage'}
                </div>
                <span>{stageLabel}</span>
              </div>
            </div>

            {/* action buttons — screening call, intake booking, assessment */}
            {(activeStageDisplay.hasScreeningCall || activeStageDisplay.hasBooking || (deal.brainsFirstUrl && !activeStageDisplay.denied)) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20, paddingTop: 20, borderTop: '1px solid #E7E3D8' }}>
                {activeStageDisplay.hasScreeningCall && programConfig?.screeningCallUrl && (
                  <a
                    href={programConfig.screeningCallUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'block', textAlign: 'center', padding: '11px 16px',
                      border: '1px solid var(--eq-blue)', background: 'var(--eq-blue)',
                      color: '#fff', fontSize: 13, textDecoration: 'none',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    {isNl ? 'plan je belafspraak →' : 'schedule a screening call →'}
                  </a>
                )}
                {activeStageDisplay.hasBooking && programConfig?.intakeBookingUrl && (
                  <a
                    href={programConfig.intakeBookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'block', textAlign: 'center', padding: '11px 16px',
                      border: '1px solid var(--eq-blue)', background: 'var(--eq-blue)',
                      color: '#fff', fontSize: 13, textDecoration: 'none',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    {isNl ? 'plan je intake →' : 'book your intake →'}
                  </a>
                )}
                {deal.brainsFirstUrl && !activeStageDisplay.denied && (
                  <a
                    href={deal.brainsFirstUrl}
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
            href={`/dashboard/${deal.program}`}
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
    </main>
  )
}
