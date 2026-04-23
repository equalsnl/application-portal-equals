'use client'

import { useState } from 'react'
import type { FormField } from '@/lib/hubspot/forms'

interface Props {
  contactId: string
  fields: FormField[]
  values: Record<string, string>
}

// These properties are always shown read-only even in edit mode
const NON_EDITABLE = new Set(['email', 'hs_object_id', 'createdate', 'lastmodifieddate'])

const labelStyle = {
  fontSize: '0.7rem',
  letterSpacing: '0.1em',
  textTransform: 'uppercase' as const,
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

function isWideField(field: FormField): boolean {
  return field.fieldType === 'multi_line_text' || field.fieldType === 'textarea'
}

export function ApplicationFields({ contactId, fields, values }: Props) {
  const [editing, setEditing] = useState(false)
  const [savedValues, setSavedValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((f) => [f.name, values[f.name] ?? '']))
  )
  const [form, setForm] = useState<Record<string, string>>(savedValues)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (fields.length === 0) {
    return (
      <p style={{ color: 'var(--eq-blue)', opacity: 0.6, fontSize: 14 }}>
        no additional fields found for this programme.
      </p>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const properties = Object.fromEntries(
      Object.entries(form).filter(([key]) => !NON_EDITABLE.has(key))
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
        {fields.map((field) => {
          const wide = isWideField(field)
          const locked = NON_EDITABLE.has(field.name)
          const showReadOnly = !editing || locked
          const displayValue = savedValues[field.name] || '—'

          return (
            <div key={field.name} style={wide ? { gridColumn: '1 / -1' } : {}}>
              <label style={labelStyle}>
                {field.label.toLowerCase()}
              </label>

              {showReadOnly ? (
                <div style={valueStyle}>{displayValue}</div>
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
      ) : (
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
      )}
    </form>
  )
}
