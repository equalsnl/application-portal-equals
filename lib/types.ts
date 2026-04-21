// lib/types.ts

export type ProgramSlug =
  | 'equals-in-tech'
  | 'dutch-for-it'
  | 'dutch-for-engineering'
  | 'dutch-for-childcare'

export interface ProgramConfig {
  slug: ProgramSlug
  name: string
  hubspotFormId: string
  hubspotPipelineId: string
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
  subState?: 'missing-info' | 'talentpool' | 'not-a-fit' | 'offer'
}

export interface ApplicationDeal {
  id: string
  program: ProgramSlug
  stageId: string
  brainsFirstUrl: string | null
  stageDisplay: StageDisplay
}

export interface Profile {
  userId: string
  hubspotContactId: string
}
