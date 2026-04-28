import type { StageDisplay } from '@/lib/types'

interface Props {
  stageDisplay: StageDisplay
  lang?: 'nl' | 'en'
  bookingUrl?: string
  screeningCallUrl?: string
}

export function NextActionPanel({ stageDisplay, lang = 'en', bookingUrl, screeningCallUrl }: Props) {
  const isNl = lang === 'nl'
  const hasButtons = (stageDisplay.hasBooking && bookingUrl) || (stageDisplay.hasScreeningCall && screeningCallUrl)

  return (
    <div style={{ background: '#F7F5EF', padding: '28px 32px' }}>
      <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.65, marginBottom: 10 }}>
        {isNl ? 'huidige fase' : 'current stage'}
      </p>
      <p style={{ fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '-0.02em', marginBottom: 10 }}>
        {stageDisplay.label}
      </p>
      <p style={{ fontSize: 14, color: 'var(--eq-blue)', opacity: 0.8, lineHeight: 1.6, marginBottom: hasButtons ? 20 : 0 }}>
        {stageDisplay.nextAction}
      </p>

      {hasButtons && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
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
              {isNl ? 'plan je intake →' : 'book your intake →'}
            </a>
          )}
          {stageDisplay.hasScreeningCall && screeningCallUrl && (
            <a
              href={screeningCallUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                padding: '11px 24px',
                border: '1px solid var(--eq-blue)',
                background: 'transparent',
                color: 'var(--eq-blue)',
                fontSize: 14,
                fontFamily: 'var(--font-sans)',
                textDecoration: 'none',
              }}
            >
              {isNl ? 'plan een belafspraak →' : 'book a screening call →'}
            </a>
          )}
        </div>
      )}
    </div>
  )
}
