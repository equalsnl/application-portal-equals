'use client'
import { useState } from 'react'

interface Props {
  programSlug: string
  onSuccess: () => void
}

const inputClass = "w-full px-3 py-2 text-base rounded border bg-white outline-none focus:ring-2 focus:ring-[#1F18C0] focus:border-[#1F18C0]"
const labelClass = "text-sm font-medium"
const inputStyle = { borderColor: 'var(--eq-line)', color: 'var(--eq-blue)' }

export function SignUpForm({ programSlug: _programSlug, onSuccess }: Props) {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    postalCode: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const res = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    const json = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(json.error ?? 'Something went wrong — please try again.')
      return
    }

    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="firstName" className={labelClass}>First name</label>
        <input
          id="firstName"
          type="text"
          required
          value={form.firstName}
          onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
          className={inputClass}
          style={inputStyle}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="lastName" className={labelClass}>Last name</label>
        <input
          id="lastName"
          type="text"
          required
          value={form.lastName}
          onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
          className={inputClass}
          style={inputStyle}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className={labelClass}>Email</label>
        <input
          id="email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className={inputClass}
          style={inputStyle}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="postalCode" className={labelClass}>Postal code</label>
        <input
          id="postalCode"
          type="text"
          required
          value={form.postalCode}
          onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
          className={inputClass}
          style={inputStyle}
        />
      </div>
      {error && <p className="text-sm" style={{ color: '#C0392B' }}>{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full px-4 py-3 text-white font-medium rounded disabled:opacity-50 transition-colors"
        style={{ backgroundColor: 'var(--eq-blue)' }}
      >
        {loading ? 'Sending...' : 'Create account'}
      </button>
    </form>
  )
}
