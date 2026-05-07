'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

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

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/confirm?next=/auth/set-password`,
    })

    setLoading(false)

    if (resetError) {
      setError(
        resetError.message ||
        JSON.stringify(resetError, Object.getOwnPropertyNames(resetError)) ||
        'unknown error — check supabase logs'
      )
      return
    }

    setSent(true)
  }

  if (sent) {
    return (
      <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
        <p className="mb-3" style={{ letterSpacing: '0.08em', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--eq-blue)' }}>
          check your inbox
        </p>
        <h1 className="first-letter-italic mb-6" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--eq-blue)' }}>
          link sent.
        </h1>
        <p style={{ color: 'var(--eq-blue)', opacity: 0.65 }}>
          we sent a password reset link to <strong>{email}</strong>. click it to set a new password.
        </p>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
      <p className="mb-3" style={{ letterSpacing: '0.08em', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--eq-blue)' }}>
        password reset
      </p>
      <h1 className="first-letter-italic mb-2" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--eq-blue)' }}>
        forgot password.
      </h1>
      <p className="mb-10" style={{ color: 'var(--eq-blue)', opacity: 0.65 }}>
        enter your email and we will send you a reset link.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <label htmlFor="email" className="block mb-1" style={labelStyle}>email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
          />
        </div>
        {error && <p className="text-sm" style={{ color: '#C0392B' }}>{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 text-white font-medium rounded disabled:opacity-50 transition-colors"
          style={{ backgroundColor: 'var(--eq-blue)', fontFamily: 'var(--font-sans)' }}
        >
          {loading ? 'sending...' : 'send reset link →'}
        </button>
      </form>
      <p className="mt-6" style={{ fontSize: '0.85rem', color: 'var(--eq-blue)', opacity: 0.6 }}>
        <a href="/login" style={{ textDecoration: 'underline' }}>back to login</a>
      </p>
    </main>
  )
}
