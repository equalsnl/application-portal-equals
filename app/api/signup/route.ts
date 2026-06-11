import { NextResponse } from 'next/server'
import { findContactByEmail, createContact, updateContact } from '@/lib/hubspot/contacts'
import { createDeal, getDealsForContact } from '@/lib/hubspot/deals'
import { hubspotFetch } from '@/lib/hubspot/client'
import { getProgramConfig } from '@/lib/config/programs'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { ProgramSlug } from '@/lib/types'

export async function POST(req: Request) {
  const body = await req.json()
  const { firstName, lastName, email, password, postalCode, programSlug } = body

  if (!firstName || !lastName || !email || !password || !postalCode || !programSlug) {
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
  } else {
    // Update the name on existing contacts — they may have come from Meta ads without a name
    await updateContact(contact.id, { firstName, lastName })
  }

  // 2. Create deal for this programme if one doesn't already exist in this pipeline
  const existingDeals = await getDealsForContact(contact.id)
  const hasExistingDeal = existingDeals.some((d) => d.program === programSlug)
  if (!hasExistingDeal) {
    const contactName = `${firstName} ${lastName}`.trim()
    await createDeal(contact.id, programConfig, contactName)
  }

  const admin = createAdminClient()
  const supabase = createClient()
  const origin = new URL(req.url).origin

  // 3. Create Supabase account via admin API — does NOT trigger Supabase's own email,
  //    so confirmation is handled exclusively via the HubSpot workflow below.
  let userId: string
  let confirmed = false

  const { data: createData, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: false,
  })

  if (createError) {
    if (createError.message.toLowerCase().includes('already registered') || createError.message.toLowerCase().includes('already exists')) {
      // Existing confirmed account — sign them in directly
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError || !signInData.user) {
        return NextResponse.json({ error: 'account already exists — check your password.' }, { status: 400 })
      }
      userId = signInData.user.id
      confirmed = true
    } else {
      return NextResponse.json({ error: createError.message }, { status: 500 })
    }
  } else if (!createData.user) {
    return NextResponse.json({ error: 'failed to create account — please try again.' }, { status: 500 })
  } else {
    userId = createData.user.id
    confirmed = false
  }

  // 4. Store contact ID in Supabase profiles — use admin client to bypass RLS
  //    since there is no active user session at signup time.
  const { error: profileError } = await admin
    .from('profiles')
    .upsert({ id: userId, hubspot_contact_id: contact.id, email }, { onConflict: 'id' })

  if (profileError) {
    console.error('Profile upsert error:', profileError)
    // Non-fatal — session is active, user can still reach dashboard
  }

  // Send confirmation email via HubSpot workflow when account needs verification
  if (!confirmed) {
    try {
      const admin = createAdminClient()
      const { data: linkData } = await admin.auth.admin.generateLink({
        type: 'magiclink',
        email,
        options: { redirectTo: `${origin}/dashboard` },
      })
      if (linkData?.properties?.hashed_token) {
        const confirmLink = `${origin}/auth/confirm?token_hash=${linkData.properties.hashed_token}&type=magiclink`
        await hubspotFetch(`/crm/v3/objects/contacts/${contact.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ properties: { portal_email_confirmation: confirmLink } }),
        })
      }
    } catch (err) {
      console.error('[signup] confirmation email failed:', err)
    }
  }

  return NextResponse.json({ success: true, confirmed })
}
