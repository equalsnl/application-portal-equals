'use client'

import { useState } from 'react'
import type { ProgramSlug } from '@/lib/types'

interface Props {
  currentProgram: ProgramSlug
  programName: string
}

const PROGRAMME_NAMES: Record<ProgramSlug, string> = {
  'equals-in-tech': 'equals in tech',
  'dutch-it':       'dutch for it',
  'engineering':    'dutch for engineering',
  'childcare':      'dutch for childcare',
}

const SUGGESTED_PROGRAMME: Record<ProgramSlug, ProgramSlug> = {
  'equals-in-tech': 'dutch-it',
  'dutch-it':       'equals-in-tech',
  'engineering':    'childcare',
  'childcare':      'engineering',
}

const NL_PROGRAMS = new Set<ProgramSlug>(['equals-in-tech'])

type View = 'default' | 'kept' | 'confirm-delete' | 'deleted'

export function DenialView({ currentProgram, programName }: Props) {
  const [view, setView] = useState<View>('default')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const isNl = NL_PROGRAMS.has(currentProgram)
  const suggestedSlug = SUGGESTED_PROGRAMME[currentProgram]
  const suggestedName = PROGRAMME_NAMES[suggestedSlug]

  async function handleDelete() {
    setDeleting(true)
    setDeleteError(null)
    const res = await fetch('/api/delete-account', { method: 'DELETE' })
    if (!res.ok) {
      setDeleting(false)
      setDeleteError(
        isNl
          ? 'er is iets misgegaan — probeer het opnieuw of neem contact op met admissions@equals.nl.'
          : 'something went wrong — please try again or contact admissions@equals.nl.'
      )
      return
    }
    setView('deleted')
    setTimeout(() => { window.location.href = 'https://equals.nl' }, 2500)
  }

  if (view === 'deleted') {
    return (
      <div style={{ padding: '48px 0' }}>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '-0.02em', marginBottom: 12 }}>
          {isNl ? 'je gegevens zijn verwijderd.' : 'your data has been removed.'}
        </p>
        <p style={{ fontSize: 14, opacity: 0.65 }}>
          {isNl ? 'je wordt doorgestuurd naar equals.nl…' : 'redirecting you to equals.nl…'}
        </p>
      </div>
    )
  }

  if (view === 'kept') {
    return (
      <div style={{ padding: '48px 0' }}>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '-0.02em', marginBottom: 12 }}>
          {isNl ? 'we houden je op de hoogte.' : 'we will keep you in the loop.'}
        </p>
        <p style={{ fontSize: 14, opacity: 0.65, maxWidth: '52ch' }}>
          {isNl
            ? 'je staat nog in ons systeem. we nemen contact op als er iets verandert of een nieuw traject beschikbaar komt.'
            : "you're still in our system. we'll reach out if something changes or a new pathway opens up."}
        </p>
      </div>
    )
  }

  if (view === 'confirm-delete') {
    return (
      <div style={{ padding: '32px', border: '1px solid #E7E3D8', maxWidth: 520 }}>
        <p style={{ fontFamily: 'var(--font-serif)', fontSize: 20, letterSpacing: '-0.02em', marginBottom: 12 }}>
          {isNl ? 'weet je het zeker?' : 'are you sure?'}
        </p>
        <p style={{ fontSize: 14, opacity: 0.75, lineHeight: 1.65, marginBottom: 24 }}>
          {isNl
            ? 'dit verwijdert je equals account permanent en verwijdert je gegevens uit onze systemen. dit kan niet ongedaan worden gemaakt.'
            : 'this will permanently delete your equals account and remove your data from our systems. this cannot be undone.'}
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
            {deleting
              ? (isNl ? 'verwijderen...' : 'deleting...')
              : (isNl ? 'ja, verwijder mijn gegevens' : 'yes, remove my data')}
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
            {isNl ? 'annuleer' : 'cancel'}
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
          {isNl
            ? `je profiel is momenteel geen match voor ${programName}.`
            : `your profile is currently not a match for ${programName}.`}
        </p>
        <p style={{ fontSize: 15, opacity: 0.75, lineHeight: 1.7, maxWidth: '58ch' }}>
          {isNl
            ? 'dit betekent niet dat de deur gesloten is. profielen veranderen, nieuwe werkgeverspartnerschappen ontstaan en omstandigheden wijzigen. we hopen je in de toekomst beter nieuws te brengen.'
            : 'this does not mean the door is closed. profiles change, new employer partnerships open up, and circumstances shift. we hope to be in touch with better news in the future.'}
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
            {isNl ? 'je past misschien bij' : 'you might be a match for'}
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
          {isNl ? 'meld je aan →' : 'apply now →'}
        </a>
      </div>

      {/* actions */}
      <div>
        <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: 16 }}>
          {isNl ? 'wat wil je doen?' : 'what would you like to do?'}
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
            {isNl ? 'houd me op de hoogte' : 'keep me updated'}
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
            {isNl ? 'verwijder mijn gegevens' : 'remove my data'}
          </button>
        </div>
      </div>
    </div>
  )
}
