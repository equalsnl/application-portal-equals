import type { StageDisplay } from '@/lib/types'

interface Props {
  stageDisplay: StageDisplay
}

export function NextActionPanel({ stageDisplay }: Props) {
  return (
    <div className="bg-gray-50 rounded-xl p-5">
      <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
        Current stage
      </p>
      <p className="font-semibold text-lg mb-2">{stageDisplay.label}</p>
      <p className="text-gray-600 text-sm">{stageDisplay.nextAction}</p>
    </div>
  )
}
