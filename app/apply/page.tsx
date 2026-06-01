import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SignUpClientWrapper } from '@/components/auth/SignUpClientWrapper'
import { HubSpotFormEmbed } from '@/components/dashboard/HubSpotFormEmbed'
import { getProgramConfig, PROGRAMS } from '@/lib/config/programs'
import { getDealsForContact } from '@/lib/hubspot/deals'
import type { ProgramSlug } from '@/lib/types'

interface Props {
  searchParams: { program?: string }
}

export default async function ApplyPage({ searchParams }: Props) {
  const programSlug = searchParams.program as ProgramSlug | undefined

  if (!programSlug) {
    return (
      <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
        <p style={{ letterSpacing: '0.08em', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--eq-blue)', marginBottom: 12 }}>
          apply
        </p>
        <h1 className="first-letter-italic" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--eq-blue)', marginBottom: 12 }}>
          choose your programme.
        </h1>
        <p style={{ color: 'var(--eq-blue)', opacity: 0.65, marginBottom: 40 }}>
          select the programme you received an invitation for.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {PROGRAMS.map((p) => (
            <Link
              key={p.slug}
              href={`/apply?program=${p.slug}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 22px',
                border: '1px solid #E7E3D8',
                color: 'var(--eq-blue)',
                textDecoration: 'none',
                fontSize: 15,
                fontFamily: 'var(--font-sans)',
              }}
            >
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: 18 }}>{p.name.toLowerCase()}</span>
              <span style={{ opacity: 0.45 }}>→</span>
            </Link>
          ))}
        </div>
      </main>
    )
  }

  let programConfig
  try {
    programConfig = getProgramConfig(programSlug)
  } catch {
    redirect('https://equals.nl')
  }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    // Existing account — check whether they already applied to this programme
    const { data: profile } = await supabase
      .from('profiles')
      .select('hubspot_contact_id')
      .eq('id', user.id)
      .single()

    if (profile) {
      const deals = await getDealsForContact(profile.hubspot_contact_id)

      if (deals.some((d) => d.program === programSlug)) {
        // Already applied — send them to their application
        redirect(`/dashboard/${programSlug}`)
      }

      // New programme — show the application form directly
      const portalId = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID ?? ''
      return (
        <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
          <p className="mb-3" style={{ letterSpacing: '0.08em', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--eq-blue)' }}>
            apply
          </p>
          <h1 className="first-letter-italic mb-10" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--eq-blue)' }}>
            {programConfig.name.toLowerCase()}.
          </h1>
          <HubSpotFormEmbed
            portalId={portalId}
            formId={programConfig.hubspotFormId}
            email={user.email!}
            programSlug={programSlug}
            lang={programConfig.language}
          />
        </main>
      )
    }

    redirect('/dashboard')
  }

  return (
    <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
      <p className="mb-3" style={{ letterSpacing: '0.08em', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--eq-blue)' }}>
        apply
      </p>
      <h1 className="first-letter-italic mb-2" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--eq-blue)' }}>
        {programConfig.name.toLowerCase()}.
      </h1>
      <p className="mb-10" style={{ color: 'var(--eq-blue)', opacity: 0.65 }}>
        create an account to start your application.
      </p>
      <SignUpClientWrapper programSlug={programSlug} />
    </main>
  )
}
