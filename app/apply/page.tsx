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
      <main className="min-h-screen px-4 py-10 max-w-lg mx-auto">
        <h1 className="text-2xl font-semibold mb-6">
          Apply for {programConfig.name}
        </h1>
        <HubSpotFormEmbed
          formId={programConfig.hubspotFormId}
          programName={programConfig.name}
        />
      </main>
    )
  }

  return (
    <main className="min-h-screen px-4 py-10 max-w-lg mx-auto">
      <h1 className="text-2xl font-semibold mb-2">
        Apply for {programConfig.name}
      </h1>
      <p className="text-gray-600 mb-8">
        Create an account to start your application.
      </p>
      <SignUpClientWrapper programSlug={programSlug} />
    </main>
  )
}
