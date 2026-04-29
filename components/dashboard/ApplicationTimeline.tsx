const JOURNEY_EN = [
  { key: 'received',  title: 'application received',          stageIds: ['167800762','2284291317','2220476656','2657348806'] },
  { key: 'reviewing', title: 'reviewing your application',    stageIds: ['3466585318','3167554775','3167554780','3165643998'] },
  { key: 'matched',   title: 'matched / on the waiting list', stageIds: ['3466585319','3167554776','3167554781','3165643999','3466585320','3466585321','3466585322','3475770601','3912495297','631881951','3079846104','3086333160','635379176','2657348811','3070627007'] },
  { key: 'intake',    title: 'intake interview',              stageIds: ['331979759','589141948','635379175','2657348810','331979763'] },
  { key: 'offer',     title: 'offer received',                stageIds: ['331979764','589141950','635379180','2657810625','354724557','589141952','635379191','2657810624'] },
  { key: 'starting',  title: 'starting class',                stageIds: ['331979765','589141953','635379192','2657810626','354724558','385302509','305806575','635379193','2657810627'] },
]

const JOURNEY_NL = [
  { key: 'received',  title: 'aanmelding ontvangen',          stageIds: JOURNEY_EN[0].stageIds },
  { key: 'reviewing', title: 'aanmelding in beoordeling',     stageIds: JOURNEY_EN[1].stageIds },
  { key: 'matched',   title: 'wachtlijst / gekoppeld',        stageIds: JOURNEY_EN[2].stageIds },
  { key: 'intake',    title: 'intakegesprek',                 stageIds: JOURNEY_EN[3].stageIds },
  { key: 'offer',     title: 'aanbod ontvangen',              stageIds: JOURNEY_EN[4].stageIds },
  { key: 'starting',  title: 'start van de klas',             stageIds: JOURNEY_EN[5].stageIds },
]

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
    <path d="M20 6 9 17l-5-5"/>
  </svg>
)

interface Props {
  stageId: string
  lang?: 'nl' | 'en'
}

export function ApplicationTimeline({ stageId, lang = 'en' }: Props) {
  const JOURNEY = lang === 'nl' ? JOURNEY_NL : JOURNEY_EN
  const currentIndex = JOURNEY.findIndex((step) => step.stageIds.includes(stageId))
  const resolvedIndex = currentIndex === -1 ? 0 : currentIndex

  return (
    <div style={{ position: 'relative', paddingLeft: 32 }}>
      {/* vertical line — only shown when there are completed steps above the current one */}
      {resolvedIndex > 0 && (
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

      {JOURNEY.filter((_, i) => i <= resolvedIndex).map((step, i) => {
        const isDone = i < resolvedIndex
        const isCurrent = i === resolvedIndex
        const isFuture = false

        let dotBg = '#fff'
        if (isDone) dotBg = 'var(--eq-blue)'
        if (isCurrent) dotBg = '#FEE937'
        const dotBorderColor = 'var(--eq-blue)'

        return (
          <div
            key={step.key}
            style={{
              position: 'relative',
              paddingBottom: i === JOURNEY.length - 1 ? 0 : 28,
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
              border: `1px solid ${isFuture ? 'rgba(31,24,192,0.4)' : dotBorderColor}`,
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
              opacity: isCurrent ? 0.6 : isFuture ? 0.35 : 0.45,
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
                opacity: isDone ? 0.55 : isFuture ? 0.35 : 1,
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
