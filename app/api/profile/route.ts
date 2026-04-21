import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { updateContact } from '@/lib/hubspot/contacts'

export async function PATCH(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  }

  const body = await req.json()
  const { firstName, lastName, postalCode } = body

  await updateContact(profile.hubspot_contact_id, {
    firstName,
    lastName,
    postalCode,
  })

  return NextResponse.json({ success: true })
}
