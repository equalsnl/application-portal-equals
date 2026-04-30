// Preview index — no auth required. Internal review only.

const PREVIEWS = [
  {
    program: 'equals-in-tech',
    name: 'Equals in Tech',
    lang: 'nl',
    stages: [
      { id: '167800762',  label: 'aanmelding ontvangen' },
      { id: '3466585318', label: 'aanmelding in beoordeling' },
      { id: '3466585319', label: 'wachtlijst' },
      { id: '3466585320', label: 'gekoppeld aan werkgever (Brunel)' },
      { id: '3466585321', label: 'gekoppeld aan werkgever (Scale-IT)' },
      { id: '3466585322', label: 'gekoppeld aan werkgever (PQR)' },
      { id: '3475770601', label: 'gekoppeld aan werkgever (Boem Security)' },
      { id: '3912495297', label: 'gekoppeld aan werkgever (OCW AI)' },
      { id: '331979759',  label: 'intakegesprek' },
      { id: '331979763',  label: 'gesprek met werkgever' },
      { id: '331979764',  label: 'aanbod ontvangen' },
      { id: '354724557',  label: 'onderteken je overeenkomst' },
      { id: '331979765',  label: 'start van de klas' },
      { id: '354724558',  label: 'huidige deelnemer (lopende klas)' },
      { id: '385302509',  label: 'huidige deelnemer (zonder match)' },
      { id: '354724559',  label: 'huidige deelnemer (alumni)' },
      { id: '354724561',  label: 'niet geselecteerd', denied: true },
    ],
  },
  {
    program: 'dutch-it',
    name: 'Dutch for IT',
    lang: 'en',
    stages: [
      { id: '2284291317', label: 'application received' },
      { id: '3167554775', label: 'reviewing your application' },
      { id: '3167554776', label: 'on the waiting list' },
      { id: '631881951',  label: 'matched with an employer' },
      { id: '3079846104', label: 'matched with an employer (Capgemini)' },
      { id: '3086333160', label: 'matched with an employer (Java / Brunel)' },
      { id: '589141948',  label: 'intake interview' },
      { id: '589141950',  label: 'offer received' },
      { id: '589141952',  label: 'sign your agreement' },
      { id: '589141953',  label: 'starting class' },
      { id: '305806575',  label: 'current student' },
      { id: '589141954',  label: 'current student (retention)' },
      { id: '589141956',  label: 'not a match', denied: true },
    ],
  },
  {
    program: 'childcare',
    name: 'Dutch for Childcare',
    lang: 'en',
    stages: [
      { id: '2220476656', label: 'application received' },
      { id: '3167554780', label: 'reviewing your application' },
      { id: '3167554781', label: 'on the waiting list' },
      { id: '635379176',  label: 'matched with an employer' },
      { id: '635379175',  label: 'intake interview' },
      { id: '635379180',  label: 'offer received' },
      { id: '635379191',  label: 'sign your agreement' },
      { id: '635379192',  label: 'starting class' },
      { id: '635379193',  label: 'current student' },
      { id: '2520235252', label: 'current student (last month)' },
      { id: '635379386',  label: 'current student (retention)' },
      { id: '635379388',  label: 'not a match', denied: true },
    ],
  },
  {
    program: 'engineering',
    name: 'Dutch for Engineering',
    lang: 'en',
    stages: [
      { id: '2657348806', label: 'application received' },
      { id: '3165643998', label: 'reviewing your application' },
      { id: '3165643999', label: 'on the waiting list' },
      { id: '2657348811', label: 'matched with an employer' },
      { id: '3070627007', label: 'matched with an employer (Alliander)' },
      { id: '2657348810', label: 'intake interview' },
      { id: '2657810625', label: 'offer received' },
      { id: '2657810624', label: 'sign your agreement' },
      { id: '2657810626', label: 'starting class' },
      { id: '2657810627', label: 'current student' },
      { id: '2657810628', label: 'current student (retention)' },
      { id: '2657810630', label: 'not a match', denied: true },
    ],
  },
]

export default function PreviewIndex() {
  return (
    <main style={{ padding: '48px 48px 96px', maxWidth: 860 }}>
      <div style={{
        background: '#1a1a2e', color: '#FFC107',
        borderRadius: 4, padding: '10px 18px',
        marginBottom: 40, fontSize: 13, fontWeight: 600,
      }}>
        ⚠️ preview index — no login required · internal use only
      </div>

      <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 8 }}>
        stage previews
      </h1>
      <p style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.55, marginBottom: 24 }}>
        each link shows the full portal — dashboard + detail page — for that stage. no login needed.
      </p>

      <a
        href="/preview/multi-programme"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', background: 'var(--eq-blue)', color: '#fff',
          textDecoration: 'none', marginBottom: 48, fontSize: 14,
        }}
      >
        <div>
          <div style={{ fontWeight: 600, marginBottom: 2 }}>multi-programme dashboard →</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>preview what the dashboard looks like when someone applies to more than one programme</div>
        </div>
      </a>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
        {PREVIEWS.map((p) => (
          <section key={p.program}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #E7E3D8' }}>
              <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 22, letterSpacing: '-0.02em', margin: 0 }}>
                {p.name.toLowerCase()}
              </h2>
              <span style={{ fontSize: 11, opacity: 0.4, letterSpacing: '0.1em', textTransform: 'uppercase' as const }}>
                {p.lang === 'nl' ? 'dutch' : 'english'} · {p.stages.length} stages
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {p.stages.map((s) => (
                <a
                  key={s.id}
                  href={`/preview/${p.program}/${s.id}`}
                  style={{
                    fontSize: 14,
                    color: s.denied ? '#C0392B' : 'var(--eq-blue)',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: '7px 10px',
                    marginLeft: -10,
                    borderRadius: 4,
                  }}
                >
                  <code style={{ fontSize: 10, opacity: 0.35, minWidth: 84, flexShrink: 0 }}>{s.id}</code>
                  <span>{s.label}</span>
                  <span style={{ opacity: 0.3, marginLeft: 'auto', fontSize: 12 }}>→</span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
