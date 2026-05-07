'use client'

import type React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface Props {
  firstName: string
  programSlug: string | null
  showExam?: boolean
}

const IconHome = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2z"/>
  </svg>
)

const IconList = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>
  </svg>
)

const IconUser = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)

const IconExt = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M7 17 17 7M8 7h9v9"/>
  </svg>
)

const IconPencil = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
)

const CONTACT_EMAIL: Record<string, string> = {
  'equals-in-tech': 'equalsintech@equals.nl',
  'dutch-it':       'dutch@equals.nl',
  'engineering':    'dutch@equals.nl',
  'childcare':      'dutch@equals.nl',
}

const NL_PROGRAMS = new Set(['equals-in-tech'])

export function DashboardSidebar({ firstName: _firstName, programSlug, showExam }: Props) {
  const contactEmail = programSlug ? (CONTACT_EMAIL[programSlug] ?? 'admissions@equals.nl') : 'admissions@equals.nl'
  const pathname = usePathname()
  const isNl = programSlug ? NL_PROGRAMS.has(programSlug) : false

  const applicationHref = programSlug ? `/dashboard/${programSlug}` : '/dashboard'

  const mainNavItems = [
    { href: '/dashboard',         label: isNl ? 'overzicht'       : 'overview',       icon: <IconHome /> },
    { href: applicationHref,      label: isNl ? 'mijn aanmelding' : 'my application', icon: <IconList /> },
  ]

  const profileNavItem = { href: '/dashboard/profile', label: isNl ? 'profiel' : 'profile', icon: <IconUser /> }

  const renderNavLink = (item: { href: string; label: string; icon: React.ReactNode }) => {
    const isActive = item.href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname.startsWith(item.href)
    return (
      <Link
        key={item.href}
        href={item.href}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 14px 10px 12px',
          marginLeft: -14,
          fontSize: 14,
          color: 'var(--eq-blue)',
          textDecoration: 'none',
          borderLeft: isActive ? '2px solid var(--eq-blue)' : '2px solid transparent',
          opacity: isActive ? 1 : 0.7,
          fontWeight: isActive ? 500 : 400,
        }}
      >
        {item.icon}
        <span>{item.label}</span>
      </Link>
    )
  }

  return (
    <aside style={{
      borderRight: '1px solid #E7E3D8',
      padding: '36px 24px',
      background: '#fff',
    }}>
      <span style={{
        fontSize: 11,
        letterSpacing: '0.18em',
        textTransform: 'uppercase' as const,
        color: 'var(--eq-blue)',
        opacity: 0.75,
      }}>
        {isNl ? 'jouw portaal' : 'your portal'}
      </span>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 20 }}>
        {mainNavItems.map(renderNavLink)}

        {showExam && (
          <div style={{ marginTop: 8 }}>
            <span style={{
              display: 'block',
              fontSize: 10,
              letterSpacing: '0.14em',
              textTransform: 'uppercase' as const,
              color: 'var(--eq-blue)',
              opacity: 0.45,
              paddingLeft: 12,
              marginBottom: 2,
            }}>
              language test
            </span>
            {renderNavLink({ href: '/dashboard/exam', label: 'test your dutch', icon: <IconPencil /> })}
          </div>
        )}

        {renderNavLink(profileNavItem)}
      </nav>

      <hr style={{ height: 1, background: '#E7E3D8', border: 0, margin: '28px 0' }} />

      <a
        href="https://equals.nl"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 13,
          color: 'var(--eq-blue)',
          textDecoration: 'none',
          opacity: 0.8,
        }}
      >
        {isNl ? 'bekijk programma\'s' : 'browse programmes'} <IconExt />
      </a>

      <hr style={{ height: 1, background: '#E7E3D8', border: 0, margin: '28px 0' }} />

      <div>
        <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.55, marginBottom: 8 }}>
          {isNl ? 'vragen?' : 'questions?'}
        </p>
        <p style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.75, lineHeight: 1.6 }}>
          {isNl ? 'stuur ons een bericht, we helpen je graag.' : 'reach out and we will do our best to help.'}
        </p>
        <a
          href={`mailto:${contactEmail}`}
          style={{
            display: 'inline-block',
            marginTop: 8,
            fontSize: 13,
            color: 'var(--eq-blue)',
            textDecoration: 'none',
            borderBottom: '1px solid var(--eq-blue)',
            opacity: 0.8,
          }}
        >
          {contactEmail}
        </a>
      </div>
    </aside>
  )
}
