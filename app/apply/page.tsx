import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { SignUpClientWrapper } from '@/components/auth/SignUpClientWrapper'
import { HubSpotFormEmbed } from '@/components/apply/HubSpotFormEmbed'
import { getProgramConfig } from '@/lib/config/programs'
import type { ProgramSlug } from '@/lib/types'

interface Props {
  searchParams: { program?: string }
}

export default async function ApplyPage({ searchParams }: Props) {
  const programSlug = searchParams.program as ProgramSlug | undefined

  if (!programSlug) {
    redirect('https://equals.nl')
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
    return (
      <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
        <p className="eq-eyebrow mb-3" style={{ letterSpacing: '0.08em', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--eq-blue)' }}>
          apply
        </p>
        <h1 className="first-letter-italic mb-8" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--eq-blue)' }}>
          {programConfig.name.toLowerCase()}.
        </h1>
        <HubSpotFormEmbed
          formId={programConfig.hubspotFormId}
          programName={programConfig.name}
        />
      </main>
    )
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
