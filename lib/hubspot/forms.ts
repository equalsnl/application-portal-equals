import { hubspotFetch } from './client'

// Fields that are part of account creation — excluded from the application view
const ACCOUNT_FIELDS = new Set(['firstname', 'lastname', 'email', 'zip'])

// File upload fields cannot be shown — HubSpot stores uploaded files as private documents
const EXCLUDED_FIELD_TYPES = new Set(['file'])

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim()
}

export interface FormField {
  name: string        // HubSpot property name, e.g. "date_of_birth"
  label: string       // Human-readable label from the form definition
  fieldType: string   // "single_line_text" | "multi_line_text" | "dropdown" | "checkbox" | etc.
  required: boolean
}

interface RawField {
  name: string
  label: string
  fieldType: string
  required: boolean
  hidden?: boolean
}

interface RawFieldGroup {
  fields: RawField[]
}

interface RawForm {
  fieldGroups: RawFieldGroup[]
}

export async function getFormFields(formId: string): Promise<FormField[]> {
  let form: RawForm
  try {
    form = await hubspotFetch<RawForm>(`/marketing/v3/forms/${formId}`)
  } catch (err) {
    console.error(`[getFormFields] failed for formId=${formId}:`, err)
    throw err
  }

  const fields: FormField[] = []
  for (const group of form.fieldGroups) {
    for (const f of group.fields) {
      if (f.hidden) continue
      if (ACCOUNT_FIELDS.has(f.name)) continue
      if (EXCLUDED_FIELD_TYPES.has(f.fieldType)) continue
      fields.push({
        name: f.name,
        label: stripHtml(f.label),
        fieldType: f.fieldType,
        required: f.required,
      })
    }
  }
  return fields
}
