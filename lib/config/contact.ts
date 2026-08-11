import { ProgramSlug } from '@/lib/types'

export const CONTACT_EMAIL: Record<ProgramSlug, string> = {
  'equals-in-tech': 'equalsintech@equals.nl',
  'dutch-it':       'dutch@equals.nl',
  'engineering':    'dutch@equals.nl',
  'childcare':      'dutch@equals.nl',
  'healthcare':     'dutch@equals.nl',
}

export function getContactEmail(slug?: string | null): string {
  return (slug && CONTACT_EMAIL[slug as ProgramSlug]) || 'dutch@equals.nl'
}
