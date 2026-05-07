const BASE_URL = 'https://api.hubapi.com'

/**
 * Uploads a PDF buffer to HubSpot's File Manager under /intake-exams/.
 * Returns the file's direct URL (private access — viewable within HubSpot).
 */
export async function uploadExamPDF(
  pdfBuffer: Buffer,
  fileName: string,
): Promise<string> {
  const token = process.env.HUBSPOT_ACCESS_TOKEN
  if (!token) throw new Error('HUBSPOT_ACCESS_TOKEN is not set')

  const formData = new FormData()
  formData.append(
    'file',
    new Blob([new Uint8Array(pdfBuffer)], { type: 'application/pdf' }),
    fileName,
  )
  formData.append('options', JSON.stringify({
    access: 'PRIVATE',
    ttl: 'P24M',
    overwrite: false,
    duplicateValidationStrategy: 'NONE',
    duplicateValidationScope: 'ENTIRE_PORTAL',
  }))
  formData.append('folderPath', '/intake-exams')

  const res = await fetch(`${BASE_URL}/files/v3/files`, {
    method: 'POST',
    headers: {
      // Content-Type intentionally omitted — fetch sets it with the correct boundary
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`HubSpot Files API error ${res.status}: ${body}`)
  }

  const data = await res.json() as { url: string }
  return data.url
}
