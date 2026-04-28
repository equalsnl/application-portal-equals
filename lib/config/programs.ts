import { ProgramConfig, ProgramSlug } from '@/lib/types'

export const PROGRAMS: ProgramConfig[] = [
  {
    slug: 'equals-in-tech',
    name: 'Equals in Tech',
    language: 'nl',
    hubspotFormId: '4365454e-8fa0-493b-84d6-6ee30b570922',
    hubspotPipelineId: '69622468',
    intakeBookingUrl: 'https://info.equals.amsterdam/plan-jouw-intake',
    screeningCallUrl: 'https://info.equals.amsterdam/nl/plan-jouw-belafspraak',
  },
  {
    slug: 'dutch-it',
    name: 'Dutch for IT',
    language: 'en',
    hubspotFormId: 'ab0d6090-5804-4b6b-8d1d-5789143cd0a0',
    hubspotPipelineId: '52150743',
    intakeBookingUrl: 'https://info.equals.amsterdam/dutch-it-intake',
    screeningCallUrl: 'https://info.equals.amsterdam/dutch-it-call',
  },
  {
    slug: 'engineering',
    name: 'Dutch for Engineering',
    language: 'en',
    hubspotFormId: '37b7a6a3-3475-46f5-9a40-12d4043d05e0',
    hubspotPipelineId: '1952197821',
    intakeBookingUrl: 'https://info.equals.amsterdam/plan-your-call-in-dutch-engineering',
    screeningCallUrl: 'https://info.equals.amsterdam/plan-your-screening-call-in-dutch-engineering',
  },
  {
    slug: 'childcare',
    name: 'Dutch for Childcare',
    language: 'en',
    hubspotFormId: 'fd5a8a3a-1e84-47ad-aa30-2b9048192f28',
    hubspotPipelineId: '412599797',
    intakeBookingUrl: 'https://info.equals.amsterdam/-childcare-intake',
    screeningCallUrl: 'https://info.equals.amsterdam/call-us-back',
  },
]

export function getProgramConfig(slug: ProgramSlug): ProgramConfig {
  const program = PROGRAMS.find((p) => p.slug === slug)
  if (!program) throw new Error(`Unknown programme slug: ${slug}`)
  return program
}
