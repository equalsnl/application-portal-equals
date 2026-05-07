import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { programSlug } = await req.json()
  if (!programSlug || typeof programSlug !== 'string') {
    return NextResponse.json({ error: 'programSlug required' }, { status: 400 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('form_submitted_programs')
    .eq('id', user.id)
    .single()

  const current: string[] = profile?.form_submitted_programs ?? []
  if (!current.includes(programSlug)) {
    await supabase
      .from('profiles')
      .update({ form_submitted_programs: [...current, programSlug] })
      .eq('id', user.id)
  }

  return NextResponse.json({ ok: true })
}
