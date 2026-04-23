import Link from 'next/link'
import type { ApplicationDeal } from '@/lib/types'

interface Props {
  deal: ApplicationDeal
}

export function ApplicationCard({ deal }: Props) {
  const programName = deal.program.replace(/-/g, ' ')

  return (
    <Link
      href={`/dashboard/${deal.program}`}
      style={{
        display: 'block',
        border: '1px solid #E7E3D8',
        padding: 20,
        color: 'var(--eq-blue)',
        textDecoration: 'none',
        transition: 'background 160ms',
      }}
    >
      <p style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>programme</p>
      <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 500, letterSpacing: '-0.02em', marginBottom: 12 }}>
        {programName}
      </h2>
      <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>
        {deal.stageDisplay.label}
      </p>
      <p style={{ fontSize: 14, opacity: 0.7 }}>{deal.stageDisplay.nextAction}</p>
    </Link>
  )
}
