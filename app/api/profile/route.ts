import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateContact } from '@/lib/hubspot/contacts'

export async function PATCH(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

  const body = await req.json()
  const { contactId, firstName, lastName, postalCode } = body

  if (!contactId) return NextResponse.json({ error: 'Missing contactId' }, { status: 400 })

  // Verify the contact belongs to this user
  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  if (!profile || profile.hubspot_contact_id !== contactId) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 403 })
  }

  await updateContact(contactId, { firstName, lastName, postalCode })

  return NextResponse.json({ success: true })
}
