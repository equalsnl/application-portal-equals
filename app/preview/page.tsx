// Preview index — lists every programme × stage combination for UI review.
// No auth required. Local use only.

const PREVIEWS = [
  {
    program: 'equals-in-tech',
    name: 'Equals in Tech',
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
      { id: '354724561',  label: 'not a match' },
    ],
  },
  {
    program: 'dutch-it',
    name: 'Dutch for IT',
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
      { id: '589141956',  label: 'not a match' },
    ],
  },
  {
    program: 'childcare',
    name: 'Dutch for Childcare',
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
      { id: '635379388',  label: 'not a match' },
    ],
  },
  {
    program: 'engineering',
    name: 'Dutch for Engineering',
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
      { id: '2657810630', label: 'not a match' },
    ],
  },
]

export default function PreviewIndex() {
  return (
    <main style={{ padding: '48px 48px 96px', maxWidth: 800 }}>
      <div style={{ background: '#FFF3CD', border: '1px solid #FFC107', borderRadius: 4, padding: '10px 16px', marginBottom: 40, fontSize: 13, color: '#856404' }}>
        ⚠️ <strong>preview index</strong> — no login required. for internal review only.
      </div>

      <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 48 }}>
        stage previews
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
        {PREVIEWS.map((p) => (
          <section key={p.program}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 22, letterSpacing: '-0.02em', marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid #E7E3D8' }}>
              {p.name.toLowerCase()}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {p.stages.map((s) => (
                <a
                  key={s.id}
                  href={`/preview/${p.program}/${s.id}`}
                  style={{ fontSize: 14, color: 'var(--eq-blue)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 12 }}
                >
                  <code style={{ fontSize: 11, opacity: 0.4, minWidth: 90 }}>{s.id}</code>
                  <span>{s.label} →</span>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
