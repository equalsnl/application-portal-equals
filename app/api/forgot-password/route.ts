import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { hubspotFetch } from '@/lib/hubspot/client'
import { findContactByEmail } from '@/lib/hubspot/contacts'

export async function POST(req: Request) {
  const { email } = await req.json()
  if (!email || typeof email !== 'string') {
    return NextResponse.json({ error: 'email required' }, { status: 400 })
  }

  const origin = new URL(req.url).origin
  const admin = createAdminClient()

  // Generate the reset link server-side — Supabase does NOT send an email here
  const { data, error } = await admin.auth.admin.generateLink({
    type: 'recovery',
    email,
    options: {
      redirectTo: `${origin}/auth/confirm?next=/auth/set-password`,
    },
  })

  if (error || !data?.properties?.action_link) {
    // Always return ok — don't reveal whether the email exists
    return NextResponse.json({ ok: true })
  }

  const resetLink = data.properties.action_link

  // Write the reset link to HubSpot — this triggers the workflow that sends the email
  try {
    const contact = await findContactByEmail(email)
    if (contact) {
      await hubspotFetch(`/crm/v3/objects/contacts/${contact.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          properties: { portal_password_reset: resetLink },
        }),
      })
    }
  } catch (err) {
    console.error('[forgot-password] HubSpot update failed:', err)
  }

  return NextResponse.json({ ok: true })
}
