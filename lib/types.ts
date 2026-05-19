// lib/types.ts

export type ProgramSlug =
  | 'equals-in-tech'
  | 'dutch-it'
  | 'engineering'
  | 'childcare'
  | 'healthcare'

export interface ProgramConfig {
  slug: ProgramSlug
  name: string
  hubspotFormId: string
  hubspotPipelineId: string
  language: 'nl' | 'en'
  intakeBookingUrl?: string
  screeningCallUrl?: string
  /** Show the Dutch intake exam tab in the dashboard sidebar */
  showExam?: boolean
}

export interface HubSpotContact {
  id: string
  firstName: string
  lastName: string
  email: string
  postalCode: string
}

export interface StageDisplay {
  label: string
  nextAction: string
  matchPercent?: number
  denied?: boolean
  hasBooking?: boolean
  hasScreeningCall?: boolean
  hasPaidOption?: boolean
}

export interface ApplicationDeal {
  id: string
  program: ProgramSlug
  stageId: string
  brainsFirstUrl: string | null
  stageDisplay: StageDisplay
  stageHistory: string[]  // all stage IDs the deal has passed through
}

export interface Profile {
  userId: string
  hubspotContactId: string
}
