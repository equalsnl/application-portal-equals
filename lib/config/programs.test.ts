import { describe, it, expect } from 'vitest'
import { getProgramConfig, PROGRAMS } from './programs'

describe('getProgramConfig', () => {
  it('returns config for a valid slug', () => {
    const config = getProgramConfig('equals-in-tech')
    expect(config.slug).toBe('equals-in-tech')
    expect(config.hubspotFormId).toBeTruthy()
  })

  it('throws for an unknown slug', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => getProgramConfig('unknown-program' as any)).toThrow()
  })

  it('has all four programmes defined', () => {
    expect(PROGRAMS).toHaveLength(4)
  })
})
