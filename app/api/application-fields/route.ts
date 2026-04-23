import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateContactProperties } from '@/lib/hubspot/contacts'

export async function PATCH(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Verify the contactId belongs to the authenticated user
  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })

  const body = await req.json()
  const { contactId, properties } = body as {
    contactId: string
    properties: Record<string, string>
  }

  if (contactId !== profile.hubspot_contact_id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    await updateContactProperties(contactId, properties)
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Failed to update contact properties:', err)
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 })
  }
}
