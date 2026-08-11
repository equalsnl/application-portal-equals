import { ProgramConfig, ProgramSlug } from '@/lib/types'

export const PROGRAMS: ProgramConfig[] = [
  {
    slug: 'equals-in-tech',
    name: 'Equals in Tech',
    language: 'nl',
    hubspotFormId: '4365454e-8fa0-493b-84d6-6ee30b570922',
    hubspotPipelineId: '69622468',
    intakeBookingUrl: '/book/intake/equals-in-tech',
    screeningCallUrl: '/book/screening/equals-in-tech',
  },
  {
    slug: 'dutch-it',
    name: 'Dutch IT',
    language: 'en',
    hubspotFormId: 'ab0d6090-5804-4b6b-8d1d-5789143cd0a0',
    hubspotPipelineId: '52150743',
    intakeBookingUrl: '/book/intake/dutch',
    screeningCallUrl: '/book/screening/dutch',
    showExam: true,
  },
  {
    slug: 'engineering',
    name: 'Dutch Engineering',
    language: 'en',
    hubspotFormId: '37b7a6a3-3475-46f5-9a40-12d4043d05e0',
    hubspotPipelineId: '1952197821',
    intakeBookingUrl: '/book/intake/dutch',
    screeningCallUrl: '/book/screening/dutch',
    showExam: true,
  },
  {
    slug: 'childcare',
    name: 'Dutch Childcare',
    language: 'en',
    hubspotFormId: 'fd5a8a3a-1e84-47ad-aa30-2b9048192f28',
    hubspotPipelineId: '412599797',
    intakeBookingUrl: '/book/intake/dutch',
    screeningCallUrl: '/book/screening/dutch',
    showExam: true,
  },
  {
    slug: 'healthcare',
    name: 'Dutch Healthcare',
    language: 'en',
    hubspotFormId: 'b0144011-0439-464f-b2b3-fffd176fe9df',
    hubspotPipelineId: '3773237476',
    intakeBookingUrl: '/book/intake/dutch',
    screeningCallUrl: '/book/screening/dutch',
    showExam: true,
  },
]

export function getProgramConfig(slug: ProgramSlug): ProgramConfig {
  const program = PROGRAMS.find((p) => p.slug === slug)
  if (!program) throw new Error(`Unknown programme slug: ${slug}`)
  return program
}
