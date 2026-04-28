import { ProgramConfig, ProgramSlug } from '@/lib/types'

// TODO: Replace placeholder IDs with real values from HubSpot before going live
// HubSpot form IDs: Marketing → Forms → select form → embed code → formId
// Pipeline IDs: CRM → Deals → select pipeline → Settings → stage IDs
export const PROGRAMS: ProgramConfig[] = [
  {
    slug: 'equals-in-tech',
    name: 'Equals in Tech',
    hubspotFormId: '4365454e-8fa0-493b-84d6-6ee30b570922',
    hubspotPipelineId: '69622468',
    intakeBookingUrl: '', // TODO: add equals in tech intake booking link
  },
  {
    slug: 'dutch-it',
    name: 'Dutch for IT',
    hubspotFormId: 'ab0d6090-5804-4b6b-8d1d-5789143cd0a0',
    hubspotPipelineId: '52150743',
    intakeBookingUrl: '', // TODO: add dutch for IT intake booking link
  },
  {
    slug: 'engineering',
    name: 'Dutch for Engineering',
    hubspotFormId: '37b7a6a3-3475-46f5-9a40-12d4043d05e0',
    hubspotPipelineId: '1952197821',
    intakeBookingUrl: '', // TODO: add dutch for engineering intake booking link
  },
  {
    slug: 'childcare',
    name: 'Dutch for Childcare',
    hubspotFormId: 'fd5a8a3a-1e84-47ad-aa30-2b9048192f28',
    hubspotPipelineId: '412599797',
    intakeBookingUrl: '', // TODO: add dutch for childcare intake booking link
  },
]

export function getProgramConfig(slug: ProgramSlug): ProgramConfig {
  const program = PROGRAMS.find((p) => p.slug === slug)
  if (!program) throw new Error(`Unknown programme slug: ${slug}`)
  return program
}
