'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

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

export function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)

    if (signInError) {
      setError('incorrect email or password.')
      return
    }

    window.location.href = '/dashboard'
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div>
        <label htmlFor="email" className={labelClass} style={labelStyle}>email</label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
      </div>
      <div>
        <label htmlFor="password" className={labelClass} style={labelStyle}>password</label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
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
        {loading ? 'signing in...' : 'sign in →'}
      </button>
    </form>
  )
}
