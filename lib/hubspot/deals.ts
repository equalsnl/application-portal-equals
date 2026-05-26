import { hubspotFetch } from './client'
import { ApplicationDeal, ProgramConfig, ProgramSlug } from '@/lib/types'
import { getStageDisplay } from './stage-map'
import { PROGRAMS } from '@/lib/config/programs'

const BRAINSFIRST_PROPERTY = 'assessment_link'

// Stage IDs for the initial "leads" stage per pipeline — deal lands here at signup.
const LEADS_STAGE: Record<string, string> = {
  '69622468':   '167800762',  // EiT: Nieuwe Lead
  '52150743':   '2284291317', // Dutch IT: Leads
  '412599797':  '2220476656', // Childcare: Leads
  '1952197821': '2657348806', // Engineering: Leads
  '3773237476': '5272071401', // Healthcare: Lead
}

export async function createDeal(
  contactId: string,
  program: ProgramConfig,
  contactName: string,
): Promise<string> {
  const stageId = LEADS_STAGE[program.hubspotPipelineId]
  if (!stageId) throw new Error(`No leads stage configured for pipeline ${program.hubspotPipelineId}`)

  const deal = await hubspotFetch<{ id: string }>('/crm/v3/objects/deals', {
    method: 'POST',
    body: JSON.stringify({
      properties: {
        dealname: contactName,
        pipeline:  program.hubspotPipelineId,
        dealstage: stageId,
      },
    }),
  })

  // Associate deal → contact
  await hubspotFetch(
    `/crm/v3/objects/deals/${deal.id}/associations/contacts/${contactId}/3`,
    { method: 'PUT' }
  )

  return deal.id
}

interface RawDeal {
  id: string
  properties: {
    dealstage: string
    pipeline: string
    [key: string]: string
  }
  propertiesWithHistory?: {
    dealstage?: { value: string }[]
  }
}

function getProgramSlugFromPipelineId(pipelineId: string): ProgramSlug | null {
  const program = PROGRAMS.find((p) => p.hubspotPipelineId === pipelineId)
  return program ? program.slug : null
}

export async function getDealsForContact(
  contactId: string
): Promise<ApplicationDeal[]> {
  const assocRes = await hubspotFetch<{ results: { id: string }[] }>(
    `/crm/v3/objects/contacts/${contactId}/associations/deals`
  )
  if (assocRes.results.length === 0) return []

  const dealIds = assocRes.results.map((r) => r.id)

  const batchRes = await hubspotFetch<{ results: RawDeal[] }>(
    '/crm/v3/objects/deals/batch/read',
    {
      method: 'POST',
      body: JSON.stringify({
        inputs: dealIds.map((id) => ({ id })),
        properties: ['dealstage', 'pipeline', BRAINSFIRST_PROPERTY],
        propertiesWithHistory: ['dealstage'],
      }),
    }
  )

  const deals = batchRes.results
    .map((deal): ApplicationDeal | null => {
      const programSlug = getProgramSlugFromPipelineId(deal.properties.pipeline)
      if (!programSlug) return null
      const stageHistory = (deal.propertiesWithHistory?.dealstage ?? [])
        .map((h) => h.value)
        .filter(Boolean)
      return {
        id: deal.id,
        program: programSlug,
        stageId: deal.properties.dealstage,
        brainsFirstUrl: deal.properties[BRAINSFIRST_PROPERTY] ?? null,
        stageDisplay: getStageDisplay(deal.properties.dealstage),
        stageHistory,
      }
    })
    .filter((d): d is ApplicationDeal => d !== null)

  // When multiple deals exist for the same program, prefer the active one over denied.
  // This handles cases where a contact was denied and then moved back to an active stage.
  const deduped = new Map<ProgramSlug, ApplicationDeal>()
  for (const deal of deals) {
    const existing = deduped.get(deal.program)
    if (!existing || (existing.stageDisplay.denied && !deal.stageDisplay.denied)) {
      deduped.set(deal.program, deal)
    }
  }

  return Array.from(deduped.values())
}
