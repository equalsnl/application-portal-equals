'use client'

import { useState } from 'react'

interface Props {
  contactId: string
  initialFirstName: string
  initialLastName: string
  initialPostalCode: string
  email: string
  lang?: 'nl' | 'en'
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

export function ProfileForm({
  contactId,
  initialFirstName,
  initialLastName,
  initialPostalCode,
  email,
  lang = 'en',
}: Props) {
  const isNl = lang === 'nl'
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState({
    firstName: initialFirstName,
    lastName: initialLastName,
    postalCode: initialPostalCode,
  })
  const [form, setForm] = useState(saved)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contactId, ...form }),
    })

    setSaving(false)
    if (!res.ok) {
      setError(isNl ? 'kon niet opslaan — probeer het opnieuw.' : 'could not save — please try again.')
      return
    }
    setSaved(form)
    setEditing(false)
  }

  function handleCancel() {
    setForm(saved)
    setError(null)
    setEditing(false)
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 560 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px 40px', marginBottom: 32 }}>
        <div>
          <span style={labelStyle}>{isNl ? 'voornaam' : 'first name'}</span>
          {editing ? (
            <input
              type="text"
              required
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
              style={inputStyle}
            />
          ) : (
            <div style={valueStyle}>{saved.firstName || '—'}</div>
          )}
        </div>

        <div>
          <span style={labelStyle}>{isNl ? 'achternaam' : 'last name'}</span>
          {editing ? (
            <input
              type="text"
              required
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
              style={inputStyle}
            />
          ) : (
            <div style={valueStyle}>{saved.lastName || '—'}</div>
          )}
        </div>

        <div>
          <span style={labelStyle}>{isNl ? 'e-mail' : 'email'}</span>
          <div style={{ ...valueStyle, opacity: 0.55 }}>{email}</div>
        </div>

        <div>
          <span style={labelStyle}>{isNl ? 'postcode' : 'postal code'}</span>
          {editing ? (
            <input
              type="text"
              value={form.postalCode}
              onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
              style={inputStyle}
            />
          ) : (
            <div style={valueStyle}>{saved.postalCode || '—'}</div>
          )}
        </div>
      </div>

      {editing && (
        <p style={{ fontSize: 12, color: 'var(--eq-blue)', opacity: 0.5, marginBottom: 20 }}>
          {isNl
            ? <>om je e-mailadres te wijzigen, neem contact op met <a href="mailto:equalsintech@equals.nl" style={{ color: 'var(--eq-blue)' }}>equalsintech@equals.nl</a></>
            : <>to update your email address, reach out to <a href="mailto:admissions@equals.nl" style={{ color: 'var(--eq-blue)' }}>admissions@equals.nl</a></>}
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
            {saving
              ? (isNl ? 'opslaan...' : 'saving...')
              : (isNl ? 'wijzigingen opslaan →' : 'save changes →')}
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
            {isNl ? 'annuleer' : 'cancel'}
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
          {isNl ? 'profiel bewerken →' : 'edit profile →'}
        </button>
      )}
    </form>
  )
}
