import type { StageDisplay } from '@/lib/types'

interface Props {
  stageDisplay: StageDisplay
  bookingUrl?: string
}

export function NextActionPanel({ stageDisplay, bookingUrl }: Props) {
  return (
    <div style={{ background: '#F7F5EF', padding: '28px 32px' }}>
      <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.65, marginBottom: 10 }}>
        current stage
      </p>
      <p style={{ fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '-0.02em', marginBottom: 10 }}>
        {stageDisplay.label}
      </p>
      <p style={{ fontSize: 14, color: 'var(--eq-blue)', opacity: 0.8, lineHeight: 1.6, marginBottom: stageDisplay.hasBooking && bookingUrl ? 20 : 0 }}>
        {stageDisplay.nextAction}
      </p>
      {stageDisplay.hasBooking && bookingUrl && (
        <a
          href={bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-block',
            padding: '11px 24px',
            background: 'var(--eq-blue)',
            color: '#fff',
            fontSize: 14,
            fontFamily: 'var(--font-sans)',
            textDecoration: 'none',
          }}
        >
          book your intake →
        </a>
      )}
    </div>
  )
}
