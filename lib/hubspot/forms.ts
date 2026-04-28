import { hubspotFetch } from './client'

// Fields that are part of account creation — excluded from the application view
const ACCOUNT_FIELDS = new Set(['firstname', 'lastname', 'email', 'zip'])

// File upload fields cannot be shown — HubSpot stores uploaded files as private documents
const EXCLUDED_FIELD_TYPES = new Set(['file'])

// Fields that are always editable regardless of whether they have a value
const ALWAYS_EDITABLE = new Set([
  'phone', 'mobilephone', 'phone_number',
  'date_of_birth', 'birthdate', 'geboortedatum',
  'zip', 'postal_code', 'postcode',
])

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim()
}

function isLinkedInEditable(value: string): boolean {
  if (!value || value.trim() === '') return true
  const v = value.trim()
  // Base URL with no username → still editable
  if (v === 'https://www.linkedin.com/in/' || v === 'https://linkedin.com/in/') return true
  // Has an actual username → locked
  return !/linkedin\.com\/in\/.+/.test(v)
}

/**
 * Returns true if a field value indicates the application form was actually submitted.
 * Phone, birthdate and postal code can arrive from Meta ads without the form being filled —
 * so we only count fields that go beyond basic contact info.
 */
export function isFormSubmissionField(field: FormField): boolean {
  const name = field.name.toLowerCase()
  if (ALWAYS_EDITABLE.has(name)) return false
  if (field.fieldType === 'phonenumber') return false
  // LinkedIn without a real profile doesn't count either
  if (name.includes('linkedin')) return false
  return true
}

/** Determines whether a field can be edited by the applicant. */
export function isFieldEditable(field: FormField, value: string): boolean {
  const name = field.name.toLowerCase()
  if (ALWAYS_EDITABLE.has(name)) return true
  if (field.fieldType === 'date' || field.fieldType === 'phonenumber') return true
  if (name.includes('linkedin')) return isLinkedInEditable(value)
  // Empty fields are editable
  return !value || value.trim() === ''
}

export interface FormField {
  name: string
  label: string
  fieldType: string
  required: boolean
  helpText?: string
  options?: { label: string; value: string }[]
}

interface RawOption {
  label: string
  value: string
}

interface RawField {
  name: string
  label: string
  fieldType: string
  required: boolean
  hidden?: boolean
  helpText?: string
  description?: string
  options?: RawOption[]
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
        helpText: f.helpText ?? f.description,
        options: f.options?.map((o) => ({ label: o.label, value: o.value })),
      })
    }
  }
  return fields
}
