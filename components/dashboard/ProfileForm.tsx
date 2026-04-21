'use client'
import { useState } from 'react'
import type { HubSpotContact } from '@/lib/types'

interface Props {
  contact: HubSpotContact
}

export function ProfileForm({ contact }: Props) {
  const [form, setForm] = useState({
    firstName: contact.firstName,
    lastName: contact.lastName,
    postalCode: contact.postalCode,
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)

    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setSaving(false)
    if (!res.ok) {
      setError('Could not save changes — please try again.')
      return
    }
    setSaved(true)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">First name</label>
        <input
          type="text"
          required
          value={form.firstName}
          onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
          className="border rounded px-3 py-2 text-base"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Last name</label>
        <input
          type="text"
          required
          value={form.lastName}
          onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
          className="border rounded px-3 py-2 text-base"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Email</label>
        <input
          type="email"
          value={contact.email}
          disabled
          className="border rounded px-3 py-2 text-base bg-gray-50 text-gray-500 cursor-not-allowed"
        />
        <p className="text-xs text-gray-400">Email cannot be changed</p>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium">Postal code</label>
        <input
          type="text"
          required
          value={form.postalCode}
          onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
          className="border rounded px-3 py-2 text-base"
        />
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      {saved && <p className="text-green-600 text-sm">Changes saved.</p>}
      <button
        type="submit"
        disabled={saving}
        className="bg-black text-white rounded px-4 py-3 font-medium disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Save changes'}
      </button>
    </form>
  )
}
