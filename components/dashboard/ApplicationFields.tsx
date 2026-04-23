'use client'

import { useState } from 'react'
import type { FormField } from '@/lib/hubspot/forms'

interface Props {
  contactId: string
  fields: FormField[]
  values: Record<string, string>
}

const labelStyle = {
  fontSize: '0.75rem',
  letterSpacing: '0.08em',
  textTransform: 'uppercase' as const,
  color: 'var(--eq-blue)',
  display: 'block',
  marginBottom: 6,
}

const inputStyle = {
  width: '100%',
  background: 'transparent',
  border: 'none',
  borderBottom: '1px solid var(--eq-line)',
  outline: 'none',
  padding: '6px 0',
  fontSize: '1rem',
  color: 'var(--eq-blue)',
  fontFamily: 'var(--font-sans)',
}

const textareaStyle = {
  ...inputStyle,
  border: '1px solid var(--eq-line)',
  padding: '8px',
  resize: 'vertical' as const,
  minHeight: 100,
}

export function ApplicationFields({ contactId, fields, values }: Props) {
  const [form, setForm] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((f) => [f.name, values[f.name] ?? '']))
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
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
    setSaved(false)

    const res = await fetch('/api/application-fields', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contactId, properties: form }),
    })

    setSaving(false)
    if (!res.ok) {
      setError('could not save — please try again.')
      return
    }
    setSaved(true)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {fields.map((field) => (
        <div key={field.name}>
          <label style={labelStyle}>
            {field.label}
            {field.required && <span style={{ opacity: 0.5 }}> *</span>}
          </label>
          {field.fieldType === 'multi_line_text' ? (
            <textarea
              value={form[field.name]}
              onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
              style={textareaStyle}
            />
          ) : (
            <input
              type="text"
              value={form[field.name]}
              onChange={(e) => setForm((f) => ({ ...f, [field.name]: e.target.value }))}
              style={inputStyle}
            />
          )}
        </div>
      ))}

      {error && <p style={{ color: '#C0392B', fontSize: 13 }}>{error}</p>}
      {saved && <p style={{ color: '#27AE60', fontSize: 13 }}>changes saved.</p>}

      <button
        type="submit"
        disabled={saving}
        style={{
          alignSelf: 'flex-start',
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
    </form>
  )
}
