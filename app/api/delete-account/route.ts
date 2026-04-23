import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { hubspotFetch } from '@/lib/hubspot/client'

export async function DELETE() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Get the HubSpot contact ID before we delete anything
  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  // Delete HubSpot contact (this also orphans any associated deals)
  if (profile?.hubspot_contact_id) {
    try {
      await hubspotFetch(`/crm/v3/objects/contacts/${profile.hubspot_contact_id}`, {
        method: 'DELETE',
      })
    } catch (err) {
      console.error('[delete-account] HubSpot delete failed:', err)
      // Continue — still delete the Supabase account
    }
  }

  // Delete the Supabase auth user (requires service role key)
  const admin = createAdminClient()
  const { error } = await admin.auth.admin.deleteUser(user.id)
  if (error) {
    console.error('[delete-account] Supabase delete failed:', error)
    return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
