import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getContact } from '@/lib/hubspot/contacts'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { ProfileForm } from '@/components/dashboard/ProfileForm'

const NL_PROGRAMS = new Set<string>(['equals-in-tech'])

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/dashboard')

  const [contact, deals] = await Promise.all([
    getContact(profile.hubspot_contact_id).catch(() => null),
    getDealsForContact(profile.hubspot_contact_id).catch(() => []),
  ])

  const firstProgram = deals[0]?.program ?? ''
  const lang: 'nl' | 'en' = NL_PROGRAMS.has(firstProgram) ? 'nl' : 'en'
  const isNl = lang === 'nl'

  return (
    <main style={{ padding: '48px 48px 96px' }}>
      <a
        href="/dashboard"
        style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}
      >
        {isNl ? '← terug naar overzicht' : '← back to overview'}
      </a>

      <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 32 }}>
        {isNl ? 'profiel' : 'profile'}
      </h1>

      <ProfileForm
        contactId={profile.hubspot_contact_id}
        initialFirstName={contact?.firstName ?? ''}
        initialLastName={contact?.lastName ?? ''}
        initialPostalCode={contact?.postalCode ?? ''}
        email={user.email ?? ''}
        lang={lang}
      />
    </main>
  )
}
