import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

vi.mock('@/lib/hubspot/contacts', () => ({
  findContactByEmail: vi.fn(),
  createContact: vi.fn(),
}))
vi.mock('@/lib/hubspot/deals', () => ({
  createDeal: vi.fn(),
  getDealsForContact: vi.fn(),
}))
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

import { findContactByEmail, createContact } from '@/lib/hubspot/contacts'
import { createDeal, getDealsForContact } from '@/lib/hubspot/deals'
import { createClient } from '@/lib/supabase/server'

const mockFind = vi.mocked(findContactByEmail)
const mockCreate = vi.mocked(createContact)
const mockCreateDeal = vi.mocked(createDeal)
const mockGetDeals = vi.mocked(getDealsForContact)
const mockSupabase = vi.mocked(createClient)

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

function mockSupabaseClient() {
  const mockSignUp = vi.fn().mockResolvedValueOnce({
    data: { user: { id: 'new-user-id' } },
    error: null,
  })
  const mockUpsert = vi.fn().mockResolvedValueOnce({ error: null })
  mockSupabase.mockReturnValueOnce({
    auth: { signUp: mockSignUp },
    from: () => ({ upsert: mockUpsert }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any)
  return { mockSignUp, mockUpsert }
}

beforeEach(() => vi.clearAllMocks())

describe('POST /api/signup', () => {
  it('creates a new HubSpot contact and deal, then sends magic link', async () => {
    mockFind.mockResolvedValueOnce(null)
    mockCreate.mockResolvedValueOnce({ id: 'new-contact-id', ...TEST_BODY })
    mockGetDeals.mockResolvedValueOnce([])
    mockCreateDeal.mockResolvedValueOnce('new-deal-id')
    const { mockSignUp } = mockSupabaseClient()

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
    expect(mockSignUp).toHaveBeenCalledOnce()
  })

  it('links to existing contact and skips deal creation if deal already exists', async () => {
    mockFind.mockResolvedValueOnce(EXISTING_CONTACT)
    mockGetDeals.mockResolvedValueOnce([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { id: 'deal-1', program: 'equals-in-tech' } as any,
    ])
    mockSupabaseClient()

    const req = new Request('http://localhost/api/signup', {
      method: 'POST',
      body: JSON.stringify(TEST_BODY),
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(mockCreate).not.toHaveBeenCalled()
    expect(mockCreateDeal).not.toHaveBeenCalled()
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
