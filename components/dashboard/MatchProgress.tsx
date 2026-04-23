import type { StageDisplay } from '@/lib/types'

interface Props {
  stageDisplay: StageDisplay
}

const STEPS = [
  { percent: 50, label: 'potential fit' },
  { percent: 70, label: 'employer match' },
  { percent: 90, label: 'offer received' },
  { percent: 100, label: 'confirmed' },
]

export function MatchProgress({ stageDisplay }: Props) {
  const { matchPercent } = stageDisplay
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
