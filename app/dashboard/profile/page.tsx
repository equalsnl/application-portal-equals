import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getContact } from '@/lib/hubspot/contacts'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { resolveHubspotContactId } from '@/lib/supabase/resolve-profile'
import { ProfileForm } from '@/components/dashboard/ProfileForm'

const NL_PROGRAMS = new Set<string>(['equals-in-tech'])

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const contactId = await resolveHubspotContactId(supabase, user.id, user.email ?? '')
  if (!contactId) redirect('/dashboard')

  const [contact, deals] = await Promise.all([
    getContact(contactId).catch(() => null),
    getDealsForContact(contactId).catch(() => []),
  ])

  const firstProgram = deals[0]?.program ?? ''
  const lang: 'nl' | 'en' = NL_PROGRAMS.has(firstProgram) ? 'nl' : 'en'
  const isNl = lang === 'nl'

  return (
    <main className="dash-main">
      <a
        href="/dashboard"
        style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}
      >
        {isNl ? '← terug naar overzicht' : '← back to overview'}
      </a>

      <h1 className="dash-h1" style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, letterSpacing: '-0.02em' }}>
        {isNl ? 'profiel' : 'profile'}
      </h1>

      <ProfileForm
        contactId={contactId}
        initialFirstName={contact?.firstName ?? ''}
        initialLastName={contact?.lastName ?? ''}
        initialPostalCode={contact?.postalCode ?? ''}
        email={user.email ?? ''}
        lang={lang}
      />
    </main>
  )
}
