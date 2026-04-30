// Denied stage IDs — used to resolve the "geen match" step
const DENIED_IDS = [
  '584092630','394765285','1213004998','354724561',
  '386695361','396698590','589141956','635379388',
  '2657810630','2893916367',
]

const JOURNEY_EN = [
  { key: 'received',   title: 'application received',          stageIds: ['2284291317','2220476656','2657348806','3167554775','3167554780','3165643998'] },
  { key: 'waiting',    title: 'waiting list',                  stageIds: ['3167554776','3167554781','3165643999','631881951','3079846104','3086333160','635379176','2657348811','3070627007'] },
  { key: 'intake',     title: 'intake interview',              stageIds: ['589141948','635379175','2657348810'] },
  { key: 'offer',      title: 'a spot has opened up',          stageIds: ['589141950','635379180','2657810625'] },
  { key: 'agreement',  title: 'sign participation agreement',  stageIds: ['589141952','635379191','2657810624'] },
  { key: 'starting',   title: 'starting class',                stageIds: ['589141953','635379192','2657810626','305806575','589141954','635379193','2520235252','635379386','2657810627','2657810628'] },
  { key: 'denied',     title: 'geen match',                    stageIds: [...DENIED_IDS] },
]

const JOURNEY_NL = [
  { key: 'received',   title: 'aanmelding ontvangen',          stageIds: ['167800762','3466585318'] },
  { key: 'waiting',    title: 'wachtlijst',                    stageIds: ['3466585319','3466585320','3466585321','3466585322','3475770601','3912495297'] },
  { key: 'intake',     title: 'intakegesprek',                 stageIds: ['331979759'] },
  { key: 'interview',  title: 'interview met werkgever',       stageIds: ['331979763'] },
  { key: 'offer',      title: 'je bent gematched',             stageIds: ['331979764'] },
  { key: 'agreement',  title: 'overeenkomst tekenen',          stageIds: ['354724557'] },
  { key: 'starting',   title: 'start van de klas',             stageIds: ['331979765','354724558','385302509','354724559'] },
  { key: 'denied',     title: 'geen match',                    stageIds: [...DENIED_IDS] },
]

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M20 6 9 17l-5-5"/>
  </svg>
)

interface Props {
  stageId: string
  lang?: 'nl' | 'en'
  stageHistory?: string[]  // all stage IDs the deal has passed through
}

export function ApplicationTimeline({ stageId, lang = 'en', stageHistory }: Props) {
  const JOURNEY = lang === 'nl' ? JOURNEY_NL : JOURNEY_EN
  const currentIndex = JOURNEY.findIndex((step) => step.stageIds.includes(stageId))
  const resolvedIndex = currentIndex === -1 ? 0 : currentIndex

  // If we have history, only show steps the applicant has actually been in.
  // Always include the current step even if somehow not in history.
  const visibleSteps = JOURNEY.filter((step, i) => {
    if (i > resolvedIndex) return false
    if (i === resolvedIndex) return true
    if (!stageHistory || stageHistory.length === 0) return true
    return step.stageIds.some((id) => stageHistory.includes(id))
  })

  return (
    <div style={{ position: 'relative', paddingLeft: 32 }}>
      {/* vertical line — only shown when there are completed steps above the current one */}
      {visibleSteps.length > 1 && (
        <div style={{
          position: 'absolute',
          left: 11,
          top: 10,
          bottom: 38,
          width: 1,
          background: 'var(--eq-blue)',
          opacity: 0.2,
        }} />
      )}

      {visibleSteps.map((step, i) => {
        const isDone = i < visibleSteps.length - 1
        const isCurrent = i === visibleSteps.length - 1

        let dotBg = '#fff'
        if (isDone) dotBg = 'var(--eq-blue)'
        if (isCurrent) dotBg = '#FEE937'
        const dotBorderColor = 'var(--eq-blue)'

        return (
          <div
            key={step.key}
            style={{
              position: 'relative',
              paddingBottom: i === resolvedIndex ? 0 : 28,
            }}
          >
            {/* dot */}
            <div style={{
              position: 'absolute',
              left: -32,
              top: 6,
              width: 22,
              height: 22,
              borderRadius: '50%',
              border: `1px solid ${dotBorderColor}`,
              background: dotBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {isDone && (
                <span style={{ color: '#fff', lineHeight: 1 }}>
                  <CheckIcon />
                </span>
              )}
              {isCurrent && (
                <div style={{
                  position: 'absolute',
                  inset: -6,
                  border: '1px solid var(--eq-blue)',
                  borderRadius: '50%',
                  opacity: 0.3,
                }} />
              )}
            </div>

            {/* time label */}
            <div style={{
              fontSize: 12,
              letterSpacing: '0.1em',
              textTransform: 'uppercase' as const,
              color: 'var(--eq-blue)',
              opacity: isCurrent ? 0.6 : 0.45,
              marginBottom: 4,
            }}>
              {isCurrent ? (lang === 'nl' ? 'nu' : 'now') : ''}
            </div>

            {/* title */}
            <div
              className="first-letter-italic"
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 22,
                letterSpacing: '-0.02em',
                opacity: isDone ? 0.55 : 1,
              }}
            >
              {step.title}
            </div>
          </div>
        )
      })}
    </div>
  )
}
