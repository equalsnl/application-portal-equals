'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface Props {
  firstName: string
  programSlug: string | null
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

const IconCal = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <path d="M16 2v4M8 2v4M3 10h18"/>
  </svg>
)

const IconCard = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="2" y="5" width="20" height="14" rx="2"/>
    <path d="M2 10h20"/>
  </svg>
)

const IconMail = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="m22 6-10 7L2 6"/>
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

export function DashboardSidebar({ firstName: _firstName, programSlug }: Props) {
  const pathname = usePathname()

  const applicationHref = programSlug ? `/dashboard/${programSlug}` : '/dashboard'

  const navItems = [
    { href: '/dashboard', label: 'overview', icon: <IconHome /> },
    { href: applicationHref, label: 'my application', icon: <IconList /> },
    { href: '/dashboard', label: 'interview', icon: <IconCal />, placeholder: true },
    { href: '/dashboard', label: 'enrolment', icon: <IconCard />, placeholder: true },
    { href: '/dashboard', label: 'messages', icon: <IconMail />, placeholder: true },
    { href: '/dashboard', label: 'profile', icon: <IconUser />, placeholder: true },
  ]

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
        your portal
      </span>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 20 }}>
        {navItems.map((item) => {
          const isActive = item.placeholder
            ? false
            : item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href)

          return (
            <Link
              key={item.label}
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
        })}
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
        browse programmes <IconExt />
      </a>
    </aside>
  )
}
