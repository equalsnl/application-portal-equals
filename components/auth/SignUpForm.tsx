'use client'
import { useState } from 'react'

interface Props {
  programSlug: string
  onSuccess: () => void
}

const labelClass = "block mb-1"
const labelStyle = { fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' as const, color: 'var(--eq-blue)' }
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

export function SignUpForm({ programSlug, onSuccess }: Props) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    postalCode: '',
  })
  const [gdpr, setGdpr] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false)

  if (awaitingConfirmation) {
    return (
      <div>
        <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.65, marginBottom: 12 }}>
          check your inbox
        </p>
        <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--eq-blue)' }}>
          we sent a confirmation link to <strong>{form.email}</strong>. click it to activate your account and go to your dashboard.
        </p>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, programSlug }),
      })

      let json: { error?: string; success?: boolean; confirmed?: boolean } = {}
      try {
        json = await res.json()
      } catch {
        // Response wasn't JSON — server likely threw an unhandled error
      }

      setLoading(false)

      if (!res.ok) {
        setError(json.error ?? `something went wrong (${res.status}) — please try again.`)
        return
      }

      if (json.confirmed === false) {
        // Email confirmation required — show "check your inbox" instead of redirecting
        setAwaitingConfirmation(true)
        return
      }

      onSuccess()
    } catch {
      setLoading(false)
      setError('could not reach the server — check your connection and try again.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <label htmlFor="firstName" className={labelClass} style={labelStyle}>first name</label>
        <input
          id="firstName"
          type="text"
          required
          value={form.firstName}
          onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
          style={inputStyle}
        />
      </div>
      <div>
        <label htmlFor="lastName" className={labelClass} style={labelStyle}>last name</label>
        <input
          id="lastName"
          type="text"
          required
          value={form.lastName}
          onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
          style={inputStyle}
        />
      </div>
      <div>
        <label htmlFor="email" className={labelClass} style={labelStyle}>email</label>
        <input
          id="email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          style={inputStyle}
        />
      </div>
      <div>
        <label htmlFor="password" className={labelClass} style={labelStyle}>password</label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          style={inputStyle}
        />
      </div>
      <div>
        <label htmlFor="postalCode" className={labelClass} style={labelStyle}>postal code</label>
        <input
          id="postalCode"
          type="text"
          required
          value={form.postalCode}
          onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
          style={inputStyle}
        />
      </div>
      {/* GDPR consent */}
      <label style={{ display: 'flex', alignItems: 'flex-start', gap: 12, cursor: 'pointer' }}>
        <input
          type="checkbox"
          required
          checked={gdpr}
          onChange={(e) => setGdpr(e.target.checked)}
          style={{
            marginTop: 3,
            width: 15,
            height: 15,
            accentColor: 'var(--eq-blue)',
            flexShrink: 0,
            cursor: 'pointer',
          }}
        />
        <span style={{ fontSize: '0.82rem', color: 'var(--eq-blue)', lineHeight: 1.5, opacity: 0.8 }}>
          i agree to the processing of my personal data in accordance with the{' '}
          <a
            href="https://equals.nl/privacybeleid/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--eq-blue)', textDecoration: 'underline' }}
            onClick={(e) => e.stopPropagation()}
          >
            equals privacy policy
          </a>
          .
        </span>
      </label>

      {error && <p className="text-sm" style={{ color: '#C0392B' }}>{error}</p>}
      <button
        type="submit"
        disabled={loading || !gdpr}
        style={{
          width: '100%',
          padding: '12px 0',
          background: gdpr ? 'var(--eq-blue)' : 'var(--eq-line)',
          color: '#fff',
          fontSize: '1rem',
          fontFamily: 'var(--font-sans)',
          border: 'none',
          cursor: gdpr ? 'pointer' : 'not-allowed',
          transition: 'background 0.15s',
        }}
      >
        {loading ? 'creating account...' : 'create account →'}
      </button>
    </form>
  )
}
