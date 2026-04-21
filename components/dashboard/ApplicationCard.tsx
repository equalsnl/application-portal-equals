import Link from 'next/link'
import type { ApplicationDeal } from '@/lib/types'

interface Props {
  deal: ApplicationDeal
}

export function ApplicationCard({ deal }: Props) {
  return (
    <Link
      href={`/dashboard/${deal.program}`}
      className="block border rounded-xl p-5 hover:shadow-sm transition-shadow"
    >
      <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">Programme</p>
      <h2 className="font-semibold text-lg mb-3 capitalize">
        {deal.program.replace(/-/g, ' ')}
      </h2>
      <p className="text-sm font-medium text-gray-800 mb-1">
        {deal.stageDisplay.label}
      </p>
      <p className="text-sm text-gray-500">{deal.stageDisplay.nextAction}</p>
    </Link>
  )
}
