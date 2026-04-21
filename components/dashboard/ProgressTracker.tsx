import { ORDERED_STAGES } from '@/lib/hubspot/stage-map'

interface Props {
  currentStageId: string
}

export function ProgressTracker({ currentStageId: current }: Props) {
  const currentIndex = ORDERED_STAGES.findIndex((s) => s.stageId === current)

  return (
    <ol className="flex flex-col gap-0">
      {ORDERED_STAGES.map((stage, i) => {
        const isDone = i < currentIndex
        const isCurrent = i === currentIndex

        return (
          <li key={stage.stageId} className="flex gap-3 items-start">
            <div className="flex flex-col items-center">
              <div
                className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 ${
                  isDone
                    ? 'bg-black border-black'
                    : isCurrent
                    ? 'bg-white border-black'
                    : 'bg-white border-gray-300'
                }`}
              />
              {i < ORDERED_STAGES.length - 1 && (
                <div
                  className={`w-0.5 h-6 ${isDone ? 'bg-black' : 'bg-gray-200'}`}
                />
              )}
            </div>
            <p
              className={`text-sm pb-4 ${
                isCurrent ? 'font-semibold text-black' : 'text-gray-500'
              }`}
            >
              {stage.label}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
