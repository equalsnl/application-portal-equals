import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { getContactProperties } from '@/lib/hubspot/contacts'
import { getFormFields } from '@/lib/hubspot/forms'
import { getProgramConfig } from '@/lib/config/programs'
import { ApplicationFields } from '@/components/dashboard/ApplicationFields'
import { HubSpotFormEmbed } from '@/components/dashboard/HubSpotFormEmbed'
import type { ProgramSlug } from '@/lib/types'

interface Props {
  params: { program: string }
}

export default async function ApplicationFieldsPage({ params }: Props) {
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

  const deals = await getDealsForContact(profile.hubspot_contact_id)
  const deal = deals.find((d) => d.program === params.program)
  if (!deal) redirect('/dashboard')

  // Denied candidates have no application to view — send them to the programme overview
  if (deal.stageDisplay.denied) redirect(`/dashboard/${params.program}`)

  const lang = programConfig.language

  const submittedPrograms: string[] = profile.form_submitted_programs ?? []

  const formFieldsResult = await getFormFields(programConfig.hubspotFormId)
    .then((f) => ({ ok: true as const, fields: f }))
    .catch((err: unknown) => ({ ok: false as const, error: String(err) }))

  const formFields = formFieldsResult.ok ? formFieldsResult.fields : []
  const formFieldsError = formFieldsResult.ok ? null : formFieldsResult.error

  // Always fetch field values — needed both to display them and to detect prior submission.
  // Historical submissions (pre-portal or via CRM) won't be in form_submitted_programs, but
  // their HubSpot contact properties will be non-empty, so we use that as a reliable fallback.
  const fieldValues = formFields.length > 0
    ? await getContactProperties(profile.hubspot_contact_id, formFields.map((f) => f.name)).catch(() => ({}))
    : {}

  const hasSubmittedForm =
    submittedPrograms.includes(params.program) ||
    Object.values(fieldValues).some((v) => typeof v === 'string' && !!v.trim())

  const portalId = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID ?? ''

  return (
    <main className="dash-main">
      <a
        href={`/dashboard/${params.program}`}
        style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}
      >
        {lang === 'nl'
          ? `← terug naar ${programConfig.name.toLowerCase()}`
          : `← back to ${programConfig.name.toLowerCase()}`}
      </a>

      <h1 className="dash-h1" style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, letterSpacing: '-0.02em' }}>
        {lang === 'nl' ? 'jouw aanmelding' : 'your application'}
      </h1>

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
    </main>
  )
}
