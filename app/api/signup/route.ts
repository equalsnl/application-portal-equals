import { NextResponse } from 'next/server'
import { findContactByEmail, createContact } from '@/lib/hubspot/contacts'
import { createDeal, getDealsForContact } from '@/lib/hubspot/deals'
import { getProgramConfig } from '@/lib/config/programs'
import { createClient } from '@/lib/supabase/server'
import type { ProgramSlug } from '@/lib/types'

export async function POST(req: Request) {
  const body = await req.json()
  const { firstName, lastName, email, postalCode, programSlug } = body

  if (!firstName || !lastName || !email || !postalCode || !programSlug) {
    return NextResponse.json(
      { error: 'All fields are required' },
      { status: 400 }
    )
  }

  let programConfig
  try {
    programConfig = getProgramConfig(programSlug as ProgramSlug)
  } catch {
    return NextResponse.json({ error: 'Unknown programme' }, { status: 400 })
  }

  // 1. Find or create HubSpot contact
  let contact = await findContactByEmail(email)
  if (!contact) {
    contact = await createContact({ firstName, lastName, email, postalCode })
  }

  // 2. Create deal for this programme if one doesn't already exist in this pipeline
  const existingDeals = await getDealsForContact(contact.id)
  const hasExistingDeal = existingDeals.some((d) => d.program === programSlug)
  if (!hasExistingDeal) {
    await createDeal(contact.id, programConfig)
  }

  // 3. Store contact ID in Supabase profiles (upsert — handles re-signups)
  const supabase = createClient()
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({ hubspot_contact_id: contact.id }, { onConflict: 'id' })

  if (profileError) {
    console.error('Profile upsert error:', profileError)
    // Non-fatal — continue to send magic link
  }

  // 4. Send magic link
  const { error: otpError } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/confirm`,
    },
  })

  if (otpError) {
    return NextResponse.json({ error: otpError.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
