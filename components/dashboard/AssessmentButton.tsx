interface Props {
  url: string
  lang?: 'nl' | 'en'
}

export function AssessmentButton({ url, lang = 'en' }: Props) {
  const isNl = lang === 'nl'
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
      <p className="font-semibold mb-1">
        {isNl ? 'maak je assessment' : 'complete your assessment'}
      </p>
      <p className="text-sm text-gray-600 mb-4">
        {isNl
          ? 'doe het BrainsFirst assessment zodat we meer kunnen leren over hoe jij het beste werkt.'
          : 'take the BrainsFirst assessment so we can learn more about how you work best.'}
      </p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block bg-black text-white rounded px-4 py-3 font-medium text-sm"
      >
        {isNl ? 'start je assessment' : 'start assessment'}
      </a>
    </div>
  )
}
