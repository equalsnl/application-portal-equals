import Link from 'next/link'
import type { ApplicationDeal } from '@/lib/types'

interface Props {
  deal: ApplicationDeal
  lang?: 'nl' | 'en'
}

export function NextStepBanner({ deal, lang = 'en' }: Props) {
  const isNl = lang === 'nl'
  const programName = deal.program.replace(/-/g, ' ')
  const stageLabel = isNl && deal.stageDisplay.denied ? 'geen match' : deal.stageDisplay.label

  return (
    <div className="dash-next-step" style={{
      background: 'var(--eq-blue)',
      borderRadius: 20,
      marginBottom: 36,
    }}>

      {/* ── top: application meta ───────────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 24,
        flexWrap: 'wrap' as const,
        paddingBottom: 20,
        marginBottom: 24,
        borderBottom: '1px solid rgba(255,255,255,0.15)',
      }}>
        <div style={{ color: '#fff' }}>
          <div style={{
            opacity: 0.7,
            textTransform: 'uppercase' as const,
            letterSpacing: '0.14em',
            fontSize: 11,
            marginBottom: 6,
          }}>
            {isNl ? 'jouw aanmelding' : 'your application'}
          </div>
          <div className="first-letter-italic" style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 22,
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
          }}>
            {programName}
          </div>
        </div>

        {deal.stageDisplay.matchPercent ? (
          <div style={{ color: '#fff', minWidth: 120 }}>
            <div style={{ opacity: 0.85, fontSize: 12, marginBottom: 6 }}>
              {deal.stageDisplay.matchPercent}% match
            </div>
            <div style={{
              height: 4,
              background: 'rgba(255,255,255,0.3)',
              borderRadius: 2,
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                width: `${deal.stageDisplay.matchPercent}%`,
                background: '#fff',
                borderRadius: 2,
              }} />
            </div>
          </div>
        ) : null}
      </div>

      {/* ── bottom: next step ───────────────────────────────────────── */}
      <div>
        <div style={{
          fontSize: 11,
          letterSpacing: '0.14em',
          textTransform: 'uppercase' as const,
          color: '#fff',
          opacity: 0.75,
          marginBottom: 12,
        }}>
          {isNl ? 'volgende stap' : 'next step'}
        </div>
        <h2 className="first-letter-italic" style={{
          fontFamily: 'var(--font-serif)',
          fontWeight: 500,
          color: '#fff',
          fontSize: 'clamp(28px, 3.6vw, 44px)',
          margin: '0 0 16px',
          letterSpacing: '-0.02em',
          lineHeight: 1.0,
        }}>
          {stageLabel}.
        </h2>
        <p style={{
          color: '#fff',
          opacity: 0.92,
          fontSize: 16,
          lineHeight: 1.6,
          maxWidth: '64ch',
          margin: '0 0 24px',
        }}>
          {deal.stageDisplay.nextAction}
          {deal.stageDisplay.hasPaidOption && (
            <>
              {' '}
              <Link
                href="/paid-option"
                style={{ color: '#FEE937', textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                want to explore joining via a paid spot? →
              </Link>
            </>
          )}
        </p>
        {deal.brainsFirstUrl && !deal.stageDisplay.denied && (
          <a
            href={deal.brainsFirstUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: '#fff',
              color: 'var(--eq-blue)',
              padding: '13px 22px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 14,
              textDecoration: 'none',
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              border: 0,
            }}
          >
            {isNl ? 'start je assessment →' : 'start your assessment →'}
          </a>
        )}
      </div>

    </div>
  )
}
