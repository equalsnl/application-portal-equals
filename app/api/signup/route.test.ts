import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

vi.mock('@/lib/hubspot/contacts', () => ({
  findContactByEmail: vi.fn(),
  createContact: vi.fn(),
}))
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

import { findContactByEmail, createContact } from '@/lib/hubspot/contacts'
import { createClient } from '@/lib/supabase/server'

const mockFind = vi.mocked(findContactByEmail)
const mockCreate = vi.mocked(createContact)
const mockSupabase = vi.mocked(createClient)

beforeEach(() => vi.clearAllMocks())

describe('POST /api/signup', () => {
  it('creates a new HubSpot contact if none exists and sends magic link', async () => {
    mockFind.mockResolvedValueOnce(null)
    mockCreate.mockResolvedValueOnce({
      id: 'new-contact-id',
      firstName: 'Test',
      lastName: 'User',
      email: 'test@example.com',
      postalCode: '1234AB',
    })

    const mockSignInWithOtp = vi.fn().mockResolvedValueOnce({ error: null })
    const mockUpsert = vi.fn().mockResolvedValueOnce({ error: null })
    mockSupabase.mockReturnValueOnce({
      auth: { signInWithOtp: mockSignInWithOtp },
      from: () => ({ upsert: mockUpsert }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    const req = new Request('http://localhost/api/signup', {
      method: 'POST',
      body: JSON.stringify({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        postalCode: '1234AB',
      }),
    })

    const res = await POST(req)
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.success).toBe(true)
    expect(mockCreate).toHaveBeenCalledOnce()
    expect(mockSignInWithOtp).toHaveBeenCalledOnce()
  })

  it('links to existing HubSpot contact if email already exists', async () => {
    mockFind.mockResolvedValueOnce({
      id: 'existing-id',
      firstName: 'Existing',
      lastName: 'User',
      email: 'existing@example.com',
      postalCode: '5678CD',
    })

    const mockSignInWithOtp = vi.fn().mockResolvedValueOnce({ error: null })
    const mockUpsert = vi.fn().mockResolvedValueOnce({ error: null })
    mockSupabase.mockReturnValueOnce({
      auth: { signInWithOtp: mockSignInWithOtp },
      from: () => ({ upsert: mockUpsert }),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any)

    const req = new Request('http://localhost/api/signup', {
      method: 'POST',
      body: JSON.stringify({
        firstName: 'Existing',
        lastName: 'User',
        email: 'existing@example.com',
        postalCode: '5678CD',
      }),
    })

    const res = await POST(req)
    expect(res.status).toBe(200)
    expect(mockCreate).not.toHaveBeenCalled()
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
