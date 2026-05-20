import { hubspotFetch } from './client'
import { HubSpotContact } from '@/lib/types'

interface RawContact {
  id: string
  properties: {
    firstname: string
    lastname: string
    email: string
    zip: string
  }
}

function mapContact(raw: RawContact): HubSpotContact {
  return {
    id: raw.id,
    firstName: raw.properties.firstname,
    lastName: raw.properties.lastname,
    email: raw.properties.email,
    postalCode: raw.properties.zip,
  }
}

export async function findContactByEmail(
  email: string
): Promise<HubSpotContact | null> {
  const res = await hubspotFetch<{ results: RawContact[] }>(
    '/crm/v3/objects/contacts/search',
    {
      method: 'POST',
      body: JSON.stringify({
        filterGroups: [{
          filters: [{ propertyName: 'email', operator: 'EQ', value: email }],
        }],
        properties: ['firstname', 'lastname', 'email', 'zip'],
        limit: 1,
      }),
    }
  )
  if (res.results.length === 0) return null
  return mapContact(res.results[0])
}

export async function createContact(data: {
  firstName: string
  lastName: string
  email: string
  postalCode: string
}): Promise<HubSpotContact> {
  const raw = await hubspotFetch<RawContact>('/crm/v3/objects/contacts', {
    method: 'POST',
    body: JSON.stringify({
      properties: {
        firstname: data.firstName,
        lastname: data.lastName,
        email: data.email,
        zip: data.postalCode,
      },
    }),
  })
  return mapContact(raw)
}

export async function updateContact(
  contactId: string,
  data: Partial<{ firstName: string; lastName: string; postalCode: string }>
): Promise<void> {
  const properties: Record<string, string> = {}
  if (data.firstName) properties.firstname = data.firstName
  if (data.lastName) properties.lastname = data.lastName
  if (data.postalCode) properties.zip = data.postalCode

  await hubspotFetch(`/crm/v3/objects/contacts/${contactId}`, {
    method: 'PATCH',
    body: JSON.stringify({ properties }),
  })
}

export async function getContact(contactId: string): Promise<HubSpotContact> {
  const raw = await hubspotFetch<RawContact>(
    `/crm/v3/objects/contacts/${contactId}?properties=firstname,lastname,email,zip`
  )
  return mapContact(raw)
}

/** Fetch extra contact properties (for application form fields). */
export async function getContactProperties(
  contactId: string,
  propertyNames: string[]
): Promise<Record<string, string>> {
  if (propertyNames.length === 0) return {}

  const qs = propertyNames.map((p) => `properties=${encodeURIComponent(p)}`).join('&')
  const raw = await hubspotFetch<{ id: string; properties: Record<string, string> }>(
    `/crm/v3/objects/contacts/${contactId}?${qs}`
  )
  return raw.properties ?? {}
}

/** Update arbitrary contact properties (for application form saves). */
export async function updateContactProperties(
  contactId: string,
  properties: Record<string, string>
): Promise<void> {
  await hubspotFetch(`/crm/v3/objects/contacts/${contactId}`, {
    method: 'PATCH',
    body: JSON.stringify({ properties }),
  })
}

/** Check if a contact has ever submitted a specific HubSpot form. Uses the v1
 *  contacts profile endpoint which returns form-submissions per contact. */
export async function hasContactSubmittedForm(contactId: string, formId: string): Promise<boolean> {
  try {
    const profile = await hubspotFetch<{ 'form-submissions'?: Array<{ 'form-id': string }> }>(
      `/contacts/v1/contact/vid/${contactId}/profile`
    )
    return profile['form-submissions']?.some((s) => s['form-id'] === formId) ?? false
  } catch {
    return false
  }
}
