import type { StageDisplay } from '@/lib/types'

interface Props {
  stageDisplay: StageDisplay
}

export function NextActionPanel({ stageDisplay }: Props) {
  return (
    <div style={{ background: '#F7F5EF', padding: '28px 32px' }}>
      <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.65, marginBottom: 10 }}>
        current stage
      </p>
      <p style={{ fontFamily: 'var(--font-serif)', fontSize: 22, letterSpacing: '-0.02em', marginBottom: 10 }}>
        {stageDisplay.label}
      </p>
      <p style={{ fontSize: 14, color: 'var(--eq-blue)', opacity: 0.8, lineHeight: 1.6 }}>
        {stageDisplay.nextAction}
      </p>
    </div>
  )
}
