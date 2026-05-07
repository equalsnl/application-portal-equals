interface Props {
  url: string
  lang?: 'nl' | 'en'
}

export function AssessmentButton({ url, lang = 'en' }: Props) {
  const isNl = lang === 'nl'
  return (
    <div style={{
      background: 'var(--eq-yellow)',
      padding: '24px 28px',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 20,
      flexWrap: 'wrap' as const,
    }}>
      <div>
        <div style={{
          fontSize: 11,
          letterSpacing: '0.14em',
          textTransform: 'uppercase' as const,
          color: 'var(--eq-blue)',
          opacity: 0.65,
          marginBottom: 6,
        }}>
          brainsfirst
        </div>
        <p style={{
          fontSize: 14,
          color: 'var(--eq-blue)',
          lineHeight: 1.5,
          margin: 0,
          maxWidth: '52ch',
        }}>
          {isNl
            ? 'doe het BrainsFirst assessment zodat we meer kunnen leren over hoe jij het beste werkt.'
            : 'take the BrainsFirst assessment so we can learn more about how you work best.'}
        </p>
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '11px 22px',
          background: 'var(--eq-blue)',
          color: '#fff',
          fontSize: 13,
          textDecoration: 'none',
          fontFamily: 'var(--font-sans)',
          fontWeight: 600,
          whiteSpace: 'nowrap' as const,
          flexShrink: 0,
        }}
      >
        {isNl ? 'start je assessment →' : 'start your assessment →'}
      </a>
    </div>
  )
}
