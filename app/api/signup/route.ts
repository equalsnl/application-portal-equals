import { NextResponse } from 'next/server'
import { findContactByEmail, createContact } from '@/lib/hubspot/contacts'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  const body = await req.json()
  const { firstName, lastName, email, postalCode } = body

  if (!firstName || !lastName || !email || !postalCode) {
    return NextResponse.json(
      { error: 'All fields are required' },
      { status: 400 }
    )
  }

  // 1. Find or create HubSpot contact
  let contact = await findContactByEmail(email)
  if (!contact) {
    contact = await createContact({ firstName, lastName, email, postalCode })
  }

  // 2. Store contact ID in Supabase profiles (upsert — handles re-signups)
  const supabase = createClient()
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({ hubspot_contact_id: contact.id }, { onConflict: 'id' })

  if (profileError) {
    console.error('Profile upsert error:', profileError)
    // Non-fatal — continue to send magic link
  }

  // 3. Send magic link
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
