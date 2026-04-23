import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContact, getContactProperties } from '@/lib/hubspot/contacts'
import { getFormFields, isFieldEditable } from '@/lib/hubspot/forms'
import { getProgramConfig } from '@/lib/config/programs'
import { NextStepBanner } from '@/components/dashboard/NextStepBanner'
import { ApplicationTimeline } from '@/components/dashboard/ApplicationTimeline'
import { StatusPill } from '@/components/dashboard/StatusPill'
import type { ProgramSlug } from '@/lib/types'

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
  const programName = deal.program.replace(/-/g, ' ')

  // Check profile completeness — fetch form fields and current contact values
  let isProfileIncomplete = false
  try {
    const programConfig = getProgramConfig(deal.program as ProgramSlug)
    const formFields = await getFormFields(programConfig.hubspotFormId)
    const requiredFields = formFields.filter((f) => f.required)
    if (requiredFields.length > 0) {
      const fieldValues = await getContactProperties(
        profile.hubspot_contact_id,
        requiredFields.map((f) => f.name)
      )
      isProfileIncomplete = requiredFields.some((f) => {
        const value = fieldValues[f.name] ?? ''
        return isFieldEditable(f, value) && (!value || value.trim() === '')
      })
    }
  } catch {
    // Non-critical — don't break the page if this fails
  }

  return (
    <main style={{ padding: '48px 48px 96px' }}>
      {/* eyebrow + heading */}
      <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
        welcome back
      </span>
      <h1
        className="first-letter-italic"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 48, margin: '10px 0 32px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
      >
        hi {firstName}.
      </h1>

      {/* complete your profile banner */}
      {isProfileIncomplete && (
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
            <strong style={{ fontWeight: 600 }}>your profile is incomplete.</strong>
            {' '}filling in the missing fields helps us find the right match for you.
          </span>
          <span style={{ whiteSpace: 'nowrap', opacity: 0.75 }}>complete your profile →</span>
        </Link>
      )}

      {/* next step banner */}
      <NextStepBanner deal={deal} />

      {/* two-col grid: timeline + details */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 36 }}>
        {/* application timeline */}
        <div>
          <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
            your progress
          </span>
          <ApplicationTimeline stageId={deal.stageId} />
        </div>

        {/* application details card */}
        <aside>
          <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
            application details
          </span>
          <div style={{
            background: '#fff',
            border: '1px solid #E7E3D8',
            padding: 28,
            marginTop: 14,
          }}>
            <div style={{ display: 'grid', gap: 14, fontSize: 14 }}>
              <div>
                <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>status</div>
                <StatusPill label={deal.stageDisplay.label} />
              </div>
              <div>
                <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>programme</div>
                <span>{programName}</span>
              </div>
              <div>
                <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>reference</div>
                <span>{deal.id.slice(-8)}</span>
              </div>
              <div>
                <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>deal stage</div>
                <span>{deal.stageDisplay.label}</span>
              </div>
            </div>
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
            view full application →
          </Link>
        </aside>
      </div>
    </main>
  )
}
