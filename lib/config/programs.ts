import { ProgramConfig, ProgramSlug } from '@/lib/types'

// TODO: Replace placeholder IDs with real values from HubSpot before going live
// HubSpot form IDs: Marketing → Forms → select form → embed code → formId
// Pipeline IDs: CRM → Deals → select pipeline → Settings → stage IDs
export const PROGRAMS: ProgramConfig[] = [
  {
    slug: 'equals-in-tech',
    name: 'Equals in Tech',
    hubspotFormId: 'REPLACE_WITH_EQUALS_IN_TECH_FORM_ID',
    hubspotPipelineId: 'REPLACE_WITH_EQUALS_IN_TECH_PIPELINE_ID',
  },
  {
    slug: 'dutch-for-it',
    name: 'Dutch for IT',
    hubspotFormId: 'REPLACE_WITH_DUTCH_FOR_IT_FORM_ID',
    hubspotPipelineId: 'REPLACE_WITH_DUTCH_FOR_IT_PIPELINE_ID',
  },
  {
    slug: 'dutch-for-engineering',
    name: 'Dutch for Engineering',
    hubspotFormId: 'REPLACE_WITH_DUTCH_FOR_ENGINEERING_FORM_ID',
    hubspotPipelineId: 'REPLACE_WITH_DUTCH_FOR_ENGINEERING_PIPELINE_ID',
  },
  {
    slug: 'dutch-for-childcare',
    name: 'Dutch for Childcare',
    hubspotFormId: 'REPLACE_WITH_DUTCH_FOR_CHILDCARE_FORM_ID',
    hubspotPipelineId: 'REPLACE_WITH_DUTCH_FOR_CHILDCARE_PIPELINE_ID',
  },
]

export function getProgramConfig(slug: ProgramSlug): ProgramConfig {
  const program = PROGRAMS.find((p) => p.slug === slug)
  if (!program) throw new Error(`Unknown programme slug: ${slug}`)
  return program
}
