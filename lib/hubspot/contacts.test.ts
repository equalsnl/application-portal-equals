import { describe, it, expect, vi, beforeEach } from 'vitest'
import { findContactByEmail, createContact, updateContact } from './contacts'

vi.mock('./client', () => ({
  hubspotFetch: vi.fn(),
}))

import { hubspotFetch } from './client'
const mockFetch = vi.mocked(hubspotFetch)

beforeEach(() => vi.clearAllMocks())

describe('findContactByEmail', () => {
  it('returns a contact when found', async () => {
    mockFetch.mockResolvedValueOnce({
      results: [{
        id: '123',
        properties: {
          firstname: 'Ada',
          lastname: 'Lovelace',
          email: 'ada@example.com',
          zip: '1234AB',
        },
      }],
    })

    const contact = await findContactByEmail('ada@example.com')
    expect(contact).not.toBeNull()
    expect(contact?.id).toBe('123')
    expect(contact?.firstName).toBe('Ada')
  })

  it('returns null when not found', async () => {
    mockFetch.mockResolvedValueOnce({ results: [] })
    const contact = await findContactByEmail('nobody@example.com')
    expect(contact).toBeNull()
  })
})

describe('createContact', () => {
  it('creates and returns a contact', async () => {
    mockFetch.mockResolvedValueOnce({
      id: '456',
      properties: {
        firstname: 'Alan',
        lastname: 'Turing',
        email: 'alan@example.com',
        zip: '5678CD',
      },
    })

    const contact = await createContact({
      firstName: 'Alan',
      lastName: 'Turing',
      email: 'alan@example.com',
      postalCode: '5678CD',
    })
    expect(contact.id).toBe('456')
  })
})
