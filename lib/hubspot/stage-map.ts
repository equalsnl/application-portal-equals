// TODO: Replace all stageId values with real HubSpot pipeline stage IDs before go-live.
// Find them in HubSpot → CRM → Deals → select pipeline → Settings → each stage shows its internal ID.

import { StageDisplay } from '@/lib/types'

interface StageEntry {
  stageId: string
  label: string
  nextAction: string
}

export const ORDERED_STAGES: StageEntry[] = [
  {
    stageId: 'account_created',
    label: 'Account created',
    nextAction: 'Complete your profile to continue.',
  },
  {
    stageId: 'profile_completed',
    label: 'Profile completed',
    nextAction: 'Submit your application to get started.',
  },
  {
    stageId: 'application_submitted',
    label: 'Application submitted',
    nextAction: 'Complete your assessment to move forward.',
  },
  {
    stageId: 'complete_assessment',
    label: 'Complete the assessment',
    nextAction: 'Use the button below to start your BrainsFirst assessment.',
  },
  {
    stageId: 'reviewing_application',
    label: 'Reviewing your application',
    nextAction: 'We are reviewing your application — we will be in touch.',
  },
  {
    stageId: 'invited_intake',
    label: 'Invited for intake interview',
    nextAction: 'You have been invited for an intake interview — check your email for details.',
  },
  {
    stageId: 'intake_scheduled',
    label: 'Intake interview scheduled',
    nextAction: 'Your intake interview is scheduled — we look forward to meeting you.',
  },
  {
    stageId: 'intake_completed',
    label: 'Intake interview completed',
    nextAction: 'We will be in touch with our decision shortly.',
  },
  {
    stageId: 'sign_agreement',
    label: 'Sign your agreement',
    nextAction: 'Check your email for the agreement — please sign it to confirm your spot.',
  },
  {
    stageId: 'start_class',
    label: 'Start class',
    nextAction: 'Welcome — you are ready to start. Check your email for details.',
  },
]

const STAGE_MAP = new Map(ORDERED_STAGES.map((s) => [s.stageId, s]))

export function getStageDisplay(stageId: string): StageDisplay {
  const stage = STAGE_MAP.get(stageId)
  if (!stage) {
    return {
      label: 'Application in progress',
      nextAction: 'We will be in touch with an update soon.',
    }
  }
  return {
    label: stage.label,
    nextAction: stage.nextAction,
  }
}
