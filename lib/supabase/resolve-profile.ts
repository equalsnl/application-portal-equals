import { SupabaseClient } from '@supabase/supabase-js'
import { findContactByEmail } from '@/lib/hubspot/contacts'
import { createAdminClient } from './admin'

/**
 * Returns the HubSpot contact ID for a user.
 *
 * Primary path: read from `profiles` table.
 * Recovery path: if the profile row is missing (failed upsert at signup),
 * look up the contact by email in HubSpot and backfill the row.
 */
export async function resolveHubspotContactId(
  supabase: SupabaseClient,
  userId: string,
  email: string
): Promise<string | null> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', userId)
    .single()

  if (profile?.hubspot_contact_id) return profile.hubspot_contact_id

  // Profile row missing — try to recover via HubSpot email lookup
  const contact = await findContactByEmail(email).catch(() => null)
  if (!contact) return null

  // Backfill the missing row so future requests are fast
  const admin = createAdminClient()
  await admin
    .from('profiles')
    .upsert({ id: userId, hubspot_contact_id: contact.id, email }, { onConflict: 'id' })

  return contact.id
}
