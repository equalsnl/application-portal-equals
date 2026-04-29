'use client'

import { useState } from 'react'
import type { FormField } from '@/lib/hubspot/forms'
import { isFieldEditable } from '@/lib/hubspot/forms'
import { isFieldVisible } from '@/lib/hubspot/field-visibility'

interface Props {
  contactId: string
  fields: FormField[]
  values: Record<string, string>
  programSlug?: string
}

const labelStyle: React.CSSProperties = {
  fontSize: '0.7rem',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: 'var(--eq-blue)',
  opacity: 0.55,
  display: 'block',
  marginBottom: 6,
}

const valueStyle: React.CSSProperties = {
  fontSize: '0.95rem',
  color: 'var(--eq-blue)',
  paddingBottom: 8,
  borderBottom: '1px solid #E7E3D8',
  minHeight: 30,
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'transparent',
  border: 'none',
  borderBottom: '1px solid var(--eq-line)',
  outline: 'none',
  padding: '6px 0',
  fontSize: '0.95rem',
  color: 'var(--eq-blue)',
  fontFamily: 'var(--font-sans)',
}

const selectStyle: React.CSSProperties = {
  width: '100%',
  background: 'transparent',
  border: 'none',
  borderBottom: '1px solid var(--eq-line)',
  outline: 'none',
  padding: '6px 0',
  fontSize: '0.95rem',
  color: 'var(--eq-blue)',
  fontFamily: 'var(--font-sans)',
  appearance: 'none',
  cursor: 'pointer',
}

const textareaStyle: React.CSSProperties = {
  width: '100%',
  background: 'transparent',
  border: '1px solid #E7E3D8',
  outline: 'none',
  padding: '8px 10px',
  fontSize: '0.95rem',
  color: 'var(--eq-blue)',
  fontFamily: 'var(--font-sans)',
  resize: 'vertical',
  minHeight: 100,
}

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
}

function isWideField(field: FormField): boolean {
  return field.fieldType === 'multi_line_text' || field.fieldType === 'textarea'
}

function isDateField(field: FormField): boolean {
  if (field.fieldType === 'date' || field.fieldType === 'datepicker') return true
  const name = field.name.toLowerCase()
  return name === 'date_of_birth' || name === 'birthdate' || name === 'geboortedatum'
}

/** Convert a HubSpot date value (Unix ms timestamp or YYYY-MM-DD) to DD-MM-YYYY for display. */
function formatDateDisplay(value: string): string {
  if (!value || value.trim() === '') return '—'
  if (/^\d{10,13}$/.test(value.trim())) {
    const d = new Date(parseInt(value))
    return `${String(d.getUTCDate()).padStart(2, '0')}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${d.getUTCFullYear()}`
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const [y, m, d] = value.split('-')
    return `${d}-${m}-${y}`
  }
  return value
}

/** Parse a DD-MM-YYYY string back to a Unix ms timestamp for HubSpot. */
function parseDateForHubSpot(ddmmyyyy: string): string {
  const match = ddmmyyyy.match(/^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})$/)
  if (!match) return ddmmyyyy
  const [, dd, mm, yyyy] = match
  const date = new Date(Date.UTC(parseInt(yyyy), parseInt(mm) - 1, parseInt(dd)))
  return String(date.getTime())
}

function getDisplayValue(field: FormField, value: string): string {
  if (!value || value.trim() === '') return '—'
  if (field.options?.length) {
    const opt = field.options.find((o) => o.value === value)
    return decodeHtml(opt?.label ?? value)
  }
  if (isDateField(field)) return formatDateDisplay(value)
  return value
}

export function ApplicationFields({ contactId, fields, values, programSlug = '' }: Props) {
  const [editing, setEditing] = useState(false)
  const [savedValues, setSavedValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((f) => [f.name, values[f.name] ?? '']))
  )
  const [form, setForm] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((f) => {
      const raw = values[f.name] ?? ''
      return [f.name, isDateField(f) && raw ? formatDateDisplay(raw) : raw]
    }))
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (fields.length === 0) {
    return (
      <p style={{ color: 'var(--eq-blue)', opacity: 0.6, fontSize: 14 }}>
        no additional fields found for this programme.
      </p>
    )
  }

  // Visibility uses saved values in view mode, live form values in edit mode
  const visibilityValues = editing ? form : savedValues

  const visibleFields = fields.filter((f) =>
    isFieldVisible(f.name, programSlug, visibilityValues)
  )

  const editableFields = visibleFields.filter((f) => isFieldEditable(f, savedValues[f.name] ?? ''))
  const hasEditable = editableFields.length > 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const properties = Object.fromEntries(
      editableFields.map((f) => {
        const value = form[f.name] ?? ''
        return [f.name, isDateField(f) && value ? parseDateForHubSpot(value) : value]
      })
    )

    const res = await fetch('/api/application-fields', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contactId, properties }),
    })

    setSaving(false)
    if (!res.ok) {
      setError('could not save — please try again.')
      return
    }
    setSavedValues(form)
    setEditing(false)
  }

  function handleCancel() {
    setForm(savedValues)
    setError(null)
    setEditing(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '28px 40px',
        marginBottom: 32,
      }}>
        {visibleFields.map((field) => {
          const wide = isWideField(field)
          const editable = isFieldEditable(field, savedValues[field.name] ?? '')
          const showInput = editing && editable
          const displayValue = getDisplayValue(field, savedValues[field.name] ?? '')

          return (
            <div key={field.name} style={wide ? { gridColumn: '1 / -1' } : {}}>
              <label style={labelStyle}>{decodeHtml(field.label.toLowerCase())}</label>

              {!showInput ? (
                <div style={{
                  ...valueStyle,
                  opacity: editable ? 1 : 0.65,
                }}>
                  {displayValue}
                </div>
              ) : field.options?.length ? (
                <select
                  value={form[field.name] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
                  style={selectStyle}
                >
                  <option value="">— select —</option>
                  {field.options.map((o) => (
                    <option key={o.value} value={o.value}>{decodeHtml(o.label)}</option>
                  ))}
                </select>
              ) : isDateField(field) ? (
                <input
                  type="text"
                  placeholder={field.helpText ?? 'DD-MM-YYYY'}
                  value={form[field.name] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
                  style={inputStyle}
                />
              ) : wide ? (
                <textarea
                  value={form[field.name] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
                  style={textareaStyle}
                />
              ) : (
                <input
                  type="text"
                  value={form[field.name] ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
                  style={inputStyle}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* locked-field note */}
      {editing && visibleFields.some((f) => !isFieldEditable(f, savedValues[f.name] ?? '')) && (
        <p style={{ fontSize: 12, color: 'var(--eq-blue)', opacity: 0.5, marginBottom: 20 }}>
          some fields cannot be changed here — reach out to{' '}
          <a href="mailto:admissions@equals.nl" style={{ color: 'var(--eq-blue)' }}>
            admissions@equals.nl
          </a>{' '}
          if you need to update them.
        </p>
      )}

      {error && (
        <p style={{ color: '#C0392B', fontSize: 13, marginBottom: 16 }}>{error}</p>
      )}

      {editing ? (
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: '11px 28px',
              border: '1px solid var(--eq-blue)',
              background: 'var(--eq-blue)',
              color: '#fff',
              fontSize: 14,
              fontFamily: 'var(--font-sans)',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.6 : 1,
            }}
          >
            {saving ? 'saving...' : 'save changes →'}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            style={{
              padding: '11px 28px',
              border: '1px solid var(--eq-blue)',
              background: 'transparent',
              color: 'var(--eq-blue)',
              fontSize: 14,
              fontFamily: 'var(--font-sans)',
              cursor: 'pointer',
              opacity: 0.7,
            }}
          >
            cancel
          </button>
        </div>
      ) : hasEditable ? (
        <button
          type="button"
          onClick={() => setEditing(true)}
          style={{
            padding: '11px 28px',
            border: '1px solid var(--eq-blue)',
            background: 'transparent',
            color: 'var(--eq-blue)',
            fontSize: 14,
            fontFamily: 'var(--font-sans)',
            cursor: 'pointer',
          }}
        >
          edit details →
        </button>
      ) : (
        <p style={{ fontSize: 12, color: 'var(--eq-blue)', opacity: 0.5 }}>
          need to update something?{' '}
          <a href="mailto:admissions@equals.nl" style={{ color: 'var(--eq-blue)' }}>
            contact admissions
          </a>
        </p>
      )}
    </form>
  )
}
