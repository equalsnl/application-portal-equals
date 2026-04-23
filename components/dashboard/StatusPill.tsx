type Tone = 'neutral' | 'yellow' | 'filled' | 'muted'

interface Props {
  label: string
  tone?: Tone
}

function getToneFromLabel(label: string): Tone {
  const l = label.toLowerCase()
  if (l === 'not a match') return 'muted'
  if (l === 'application received' || l === 'reviewing your application' || l === 'reviewing') return 'neutral'
  if (l === 'on the waiting list' || l === 'matched' || l === 'matched with an employer') return 'yellow'
  if (l === 'intake interview' || l === 'interview with employer') return 'yellow'
  if (l === 'offer received' || l === 'sign your agreement') return 'yellow'
  if (l === 'starting class' || l === 'current student') return 'filled'
  return 'neutral'
}

export function StatusPill({ label, tone }: Props) {
  const resolvedTone = tone ?? getToneFromLabel(label)

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '5px 12px',
    borderRadius: 999,
    fontSize: 12,
    letterSpacing: '0.05em',
    border: '1px solid var(--eq-blue)',
    color: 'var(--eq-blue)',
    background: '#fff',
    whiteSpace: 'nowrap',
  }

  const toneStyles: Record<Tone, React.CSSProperties> = {
    neutral: {},
    yellow: { background: '#FEE937', borderColor: '#FEE937' },
    filled: { background: 'var(--eq-blue)', color: '#fff' },
    muted: { opacity: 0.4 },
  }

  const dotColor = resolvedTone === 'filled' ? '#fff' : 'var(--eq-blue)'

  return (
    <span style={{ ...baseStyle, ...toneStyles[resolvedTone] }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: dotColor, display: 'inline-block', flexShrink: 0 }} />
      {label}
    </span>
  )
}
