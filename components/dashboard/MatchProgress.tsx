import type { StageDisplay } from '@/lib/types'

interface Props {
  stageDisplay: StageDisplay
  lang?: 'nl' | 'en'
}

const STEPS_EN = [
  { percent: 10,  label: 'applied' },
  { percent: 30,  label: 'shortlisted' },
  { percent: 60,  label: 'matched' },
  { percent: 80,  label: 'offer' },
  { percent: 100, label: 'confirmed' },
]

const STEPS_NL = [
  { percent: 10,  label: 'aangemeld' },
  { percent: 30,  label: 'in beoordeling' },
  { percent: 60,  label: 'gematcht' },
  { percent: 80,  label: 'aanbod' },
  { percent: 100, label: 'bevestigd' },
]

export function MatchProgress({ stageDisplay, lang = 'en' }: Props) {
  const { matchPercent } = stageDisplay
  const STEPS = lang === 'nl' ? STEPS_NL : STEPS_EN
  if (matchPercent === undefined) return null

  return (
    <div className="flex flex-col gap-3">
      {/* bar */}
      <div
        className="w-full h-2 rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--eq-line)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${matchPercent}%`, backgroundColor: 'var(--eq-blue)' }}
        />
      </div>

      {/* step labels */}
      <ol className="flex justify-between">
        {STEPS.map((step) => {
          const isReached = matchPercent >= step.percent
          return (
            <li
              key={step.percent}
              className="text-xs"
              style={{
                color: isReached ? 'var(--eq-blue)' : 'var(--eq-line-cool)',
                fontWeight: isReached ? 500 : 400,
              }}
            >
              {step.label}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
