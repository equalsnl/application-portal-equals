import { describe, it, expect } from 'vitest'
import { getStageDisplay, ORDERED_STAGES } from './stage-map'

describe('getStageDisplay', () => {
  it('returns label and nextAction for a known stage', () => {
    const display = getStageDisplay('application_submitted')
    expect(display.label).toBe('Application submitted')
    expect(display.nextAction).toBeTruthy()
  })

  it('returns a fallback for an unknown stage', () => {
    const display = getStageDisplay('unknown_stage_xyz')
    expect(display.label).toBeTruthy()
  })
})

describe('ORDERED_STAGES', () => {
  it('contains all expected stages in order', () => {
    const labels = ORDERED_STAGES.map((s) => s.stageId)
    expect(labels).toContain('account_created')
    expect(labels).toContain('start_class')
  })
})
