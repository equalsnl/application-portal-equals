interface Props {
  url: string
}

export function AssessmentButton({ url }: Props) {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
      <p className="font-semibold mb-1">Complete your assessment</p>
      <p className="text-sm text-gray-600 mb-4">
        Take the BrainsFirst assessment so we can learn more about how you work best.
      </p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block bg-black text-white rounded px-4 py-3 font-medium text-sm"
      >
        Start assessment
      </a>
    </div>
  )
}
