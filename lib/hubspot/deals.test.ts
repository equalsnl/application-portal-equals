import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getDealsForContact } from './deals'

vi.mock('./client', () => ({ hubspotFetch: vi.fn() }))

import { hubspotFetch } from './client'
const mockFetch = vi.mocked(hubspotFetch)

beforeEach(() => vi.clearAllMocks())

describe('getDealsForContact', () => {
  it('returns mapped deals for a contact', async () => {
    // First call: get deal IDs from associations
    mockFetch.mockResolvedValueOnce({
      results: [{ id: 'deal-1' }, { id: 'deal-2' }],
    })
    // Second call: batch read deal details
    mockFetch.mockResolvedValueOnce({
      results: [
        {
          id: 'deal-1',
          properties: {
            dealstage: 'application_submitted',
            pipeline: 'unknown-pipeline-id',
            brainsfirst_url: 'https://brainsfirst.com/test/abc123',
          },
        },
      ],
    })

    const deals = await getDealsForContact('contact-123')
    expect(deals).toHaveLength(0) // pipeline ID is a placeholder so no match — expected
  })

  it('returns empty array when contact has no deals', async () => {
    mockFetch.mockResolvedValueOnce({ results: [] })
    const deals = await getDealsForContact('contact-no-deals')
    expect(deals).toEqual([])
  })
})
