import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

vi.mock('@/lib/hubspot/contacts', () => ({
  findContactByEmail: vi.fn(),
  createContact: vi.fn(),
  updateContact: vi.fn(),
}))
vi.mock('@/lib/hubspot/deals', () => ({
  createDeal: vi.fn(),
  getDealsForContact: vi.fn(),
}))
vi.mock('@/lib/hubspot/client', () => ({
  hubspotFetch: vi.fn(),
}))
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: vi.fn(),
}))

import { findContactByEmail, createContact, updateContact } from '@/lib/hubspot/contacts'
import { createDeal, getDealsForContact } from '@/lib/hubspot/deals'
import { hubspotFetch } from '@/lib/hubspot/client'
import { createAdminClient } from '@/lib/supabase/admin'

const mockFind = vi.mocked(findContactByEmail)
const mockCreate = vi.mocked(createContact)
const mockUpdate = vi.mocked(updateContact)
const mockCreateDeal = vi.mocked(createDeal)
const mockGetDeals = vi.mocked(getDealsForContact)
const mockHubspotFetch = vi.mocked(hubspotFetch)
const mockAdminClient = vi.mocked(createAdminClient)

const TEST_BODY = {
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  password: 'testpassword123',
  postalCode: '1234AB',
  programSlug: 'equals-in-tech',
}

const EXISTING_CONTACT = {
  id: 'existing-id',
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  postalCode: '1234AB',
}

// The route creates the account and stores the profile via the admin client
// (bypasses RLS — there's no session yet), not the regular server client.
function mockAdmin() {
  const mockCreateUser = vi.fn().mockResolvedValue({
    data: { user: { id: 'new-user-id' } },
    error: null,
  })
  const mockGenerateLink = vi.fn().mockResolvedValue({
    data: { properties: { hashed_token: 'test-token' } },
  })
  const mockUpsert = vi.fn().mockResolvedValue({ error: null })
  mockAdminClient.mockReturnValue({
    auth: { admin: { createUser: mockCreateUser, generateLink: mockGenerateLink } },
    from: () => ({ upsert: mockUpsert }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any)
  return { mockCreateUser, mockGenerateLink, mockUpsert }
}

beforeEach(() => vi.clearAllMocks())

describe('POST /api/signup', () => {
  it('creates a new HubSpot contact and deal, then sends magic link', async () => {
    mockFind.mockResolvedValueOnce(null)
    mockCreate.mockResolvedValueOnce({ id: 'new-contact-id', ...TEST_BODY })
    mockGetDeals.mockResolvedValueOnce([])
    mockCreateDeal.mockResolvedValueOnce('new-deal-id')
    mockHubspotFetch.mockResolvedValueOnce({} as unknown as Response)
    const { mockCreateUser } = mockAdmin()

    const req = new Request('http://localhost/api/signup', {
      method: 'POST',
      body: JSON.stringify(TEST_BODY),
    })

    const res = await POST(req)
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.success).toBe(true)
    expect(mockCreate).toHaveBeenCalledOnce()
    expect(mockCreateDeal).toHaveBeenCalledOnce()
    expect(mockCreateUser).toHaveBeenCalledOnce()
  })

  it('links to existing contact and skips deal creation if deal already exists', async () => {
    mockFind.mockResolvedValueOnce(EXISTING_CONTACT)
    mockUpdate.mockResolvedValueOnce(EXISTING_CONTACT)
    mockGetDeals.mockResolvedValueOnce([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { id: 'deal-1', program: 'equals-in-tech' } as any,
    ])
    mockHubspotFetch.mockResolvedValueOnce({} as unknown as Response)
    mockAdmin()

    const req = new Request('http://localhost/api/signup', {
      method: 'POST',
      body: JSON.stringify(TEST_BODY),
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(mockCreate).not.toHaveBeenCalled()
    expect(mockCreateDeal).not.toHaveBeenCalled()
    expect(mockUpdate).toHaveBeenCalledOnce()
  })

  it('returns 400 for missing fields', async () => {
    const req = new Request('http://localhost/api/signup', {
      method: 'POST',
      body: JSON.stringify({ email: 'test@example.com' }),
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
