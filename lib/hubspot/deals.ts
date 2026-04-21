// NOTE: Replace 'brainsfirst_url' with the real HubSpot deal property internal name.
// Find it in HubSpot → Settings → Properties → Deal properties → select property → Internal name.

import { hubspotFetch } from './client'
import { ApplicationDeal, ProgramSlug } from '@/lib/types'
import { getStageDisplay } from './stage-map'
import { PROGRAMS } from '@/lib/config/programs'

const BRAINSFIRST_PROPERTY = 'brainsfirst_url' // TODO: confirm real property name

interface RawDeal {
  id: string
  properties: {
    dealstage: string
    pipeline: string
    [key: string]: string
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
      }),
    }
  )

  return batchRes.results
    .map((deal): ApplicationDeal | null => {
      const programSlug = getProgramSlugFromPipelineId(deal.properties.pipeline)
      if (!programSlug) return null
      return {
        id: deal.id,
        program: programSlug,
        stageId: deal.properties.dealstage,
        brainsFirstUrl: deal.properties[BRAINSFIRST_PROPERTY] ?? null,
        stageDisplay: getStageDisplay(deal.properties.dealstage),
      }
    })
    .filter((d): d is ApplicationDeal => d !== null)
}
