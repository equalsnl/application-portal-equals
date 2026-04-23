'use client'

import { useState } from 'react'
import type { ProgramSlug } from '@/lib/types'

interface Props {
  currentProgram: ProgramSlug
  programName: string
}

const PROGRAMME_NAMES: Record<ProgramSlug, string> = {
  'equals-in-tech': 'equals in tech',
  'dutch-for-it': 'dutch for it',
  'dutch-for-engineering': 'dutch for engineering',
  'dutch-for-childcare': 'dutch for childcare',
}

// Simple pairing: suggest the most related alternative programme
const SUGGESTED_PROGRAMME: Record<ProgramSlug, ProgramSlug> = {
  'equals-in-tech': 'dutch-for-it',
  'dutch-for-it': 'equals-in-tech',
  'dutch-for-engineering': 'dutch-for-childcare',
  'dutch-for-childcare': 'dutch-for-engineering',
}

type View = 'default' | 'kept' | 'confirm-delete' | 'deleted'

export function DenialView({ currentProgram, programName }: Props) {
  const [view, setView] = useState<View>('default')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const suggestedSlug = SUGGESTED_PROGRAMME[currentProgram]
  const suggestedName = PROGRAMME_NAMES[suggestedSlug]

  async function handleDelete() {
    setDeleting(true)
    setDeleteError(null)
    const res = await fetch('/api/delete-account', { method: 'DELETE' })
    if (!res.ok) {
      setDeleting(false)
      setDeleteError('something went wrong — please try again or contact admissions@equals.nl.')
      return
    }
    setView('deleted')
    setTimeout(() => { window.location.href = 'https://equals.nl' }, 2500)
  }

  if (view === 'deleted') {
    return (
      <div style={{ padding: '48px 0' }}>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '-0.02em', marginBottom: 12 }}>
          your data has been removed.
        </p>
        <p style={{ fontSize: 14, opacity: 0.65 }}>redirecting you to equals.nl&hellip;</p>
      </div>
    )
  }

  if (view === 'kept') {
    return (
      <div style={{ padding: '48px 0' }}>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '-0.02em', marginBottom: 12 }}>
          we will keep you in the loop.
        </p>
        <p style={{ fontSize: 14, opacity: 0.65, maxWidth: '52ch' }}>
          you&apos;re still in our system. we&apos;ll reach out if something changes or a new pathway opens up.
        </p>
      </div>
    )
  }

  if (view === 'confirm-delete') {
    return (
      <div style={{ padding: '32px', border: '1px solid #E7E3D8', maxWidth: 520 }}>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 20, letterSpacing: '-0.02em', marginBottom: 12 }}>
          are you sure?
        </p>
        <p style={{ fontSize: 14, opacity: 0.75, lineHeight: 1.65, marginBottom: 24 }}>
          this will permanently delete your equals account and remove your data from our systems.
          this cannot be undone.
        </p>
        {deleteError && (
          <p style={{ fontSize: 13, color: '#C0392B', marginBottom: 16 }}>{deleteError}</p>
        )}
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{
              padding: '11px 28px',
              border: '1px solid #C0392B',
              background: '#C0392B',
              color: '#fff',
              fontSize: 14,
              fontFamily: 'var(--font-sans)',
              cursor: deleting ? 'not-allowed' : 'pointer',
              opacity: deleting ? 0.6 : 1,
            }}
          >
            {deleting ? 'deleting...' : 'yes, remove my data'}
          </button>
          <button
            onClick={() => setView('default')}
            disabled={deleting}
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
      </div>
    )
  }

  return (
    <div>
      {/* message */}
      <div style={{ marginBottom: 36 }}>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 28, letterSpacing: '-0.02em', marginBottom: 16 }}>
          your profile is currently not a match for {programName}.
        </p>
        <p style={{ fontSize: 15, opacity: 0.75, lineHeight: 1.7, maxWidth: '58ch' }}>
          this does not mean the door is closed. profiles change, new employer partnerships open up,
          and circumstances shift. we hope to be in touch with better news in the future.
        </p>
      </div>

      {/* programme suggestion */}
      <div style={{
        border: '1px solid #E7E3D8',
        padding: '24px 28px',
        marginBottom: 36,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
        flexWrap: 'wrap',
      }}>
        <div>
          <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: 6 }}>
            you might be a match for
          </p>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '-0.02em' }}>
            {suggestedName}
          </p>
        </div>
        <a
          href={`/apply?program=${suggestedSlug}`}
          style={{
            padding: '11px 24px',
            border: '1px solid var(--eq-blue)',
            background: 'var(--eq-blue)',
            color: '#fff',
            fontSize: 14,
            fontFamily: 'var(--font-sans)',
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          apply now →
        </a>
      </div>

      {/* actions */}
      <div>
        <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: 16 }}>
          what would you like to do?
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            onClick={() => setView('kept')}
            style={{
              padding: '11px 24px',
              border: '1px solid var(--eq-blue)',
              background: 'transparent',
              color: 'var(--eq-blue)',
              fontSize: 14,
              fontFamily: 'var(--font-sans)',
              cursor: 'pointer',
            }}
          >
            keep me updated
          </button>
          <button
            onClick={() => setView('confirm-delete')}
            style={{
              padding: '11px 24px',
              border: '1px solid rgba(11,10,62,0.3)',
              background: 'transparent',
              color: 'var(--eq-blue)',
              fontSize: 14,
              fontFamily: 'var(--font-sans)',
              cursor: 'pointer',
              opacity: 0.65,
            }}
          >
            remove my data
          </button>
        </div>
      </div>
    </div>
  )
}
