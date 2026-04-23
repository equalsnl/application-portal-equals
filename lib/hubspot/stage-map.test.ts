import { describe, it, expect } from 'vitest'
import { getStageDisplay } from './stage-map'

describe('getStageDisplay', () => {
  it('returns the correct label for a known stage ID', () => {
    const display = getStageDisplay('167800762') // EiT: Nieuwe Lead
    expect(display.label).toBe('application received')
    expect(display.nextAction).toBeTruthy()
  })

  it('returns matchPercent for talentpool stages', () => {
    const display = getStageDisplay('3466585319') // EiT: FF Talentpool
    expect(display.matchPercent).toBe(50)
  })

  it('returns matchPercent 70 for employer talentpool stages', () => {
    const display = getStageDisplay('3466585320') // EiT: Brunel
    expect(display.matchPercent).toBe(70)
  })

  it('returns matchPercent 90 for approved stages', () => {
    const display = getStageDisplay('331979764') // EiT: Contract tekenen werkgever
    expect(display.matchPercent).toBe(90)
  })

  it('returns a fallback for an unmapped internal stage ID', () => {
    const display = getStageDisplay('999999999')
    expect(display.label).toBeTruthy()
    expect(display.nextAction).toBeTruthy()
    expect(display.matchPercent).toBeUndefined()
  })

  it('marks denied stages correctly', () => {
    const display = getStageDisplay('584092630') // EiT: Lost
    expect(display.label).toBe('not a match')
  })
})
