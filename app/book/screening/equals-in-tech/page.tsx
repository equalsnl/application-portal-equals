import { HubSpotMeeting } from '@/components/booking/HubSpotMeeting'

export default function EitScreeningPage() {
  return (
    <main style={{ padding: '48px 48px 96px' }}>
      <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
        equals in tech
      </span>
      <h1
        className="first-letter-italic"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 42, margin: '10px 0 12px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
      >
        plan je belafspraak.
      </h1>
      <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--eq-blue)', opacity: 0.8, marginBottom: 48, maxWidth: '52ch' }}>
        kies een tijd die jou uitkomt. je kunt terecht bij danielle of zenayda — kies de agenda met de meeste beschikbaarheid voor jou.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <HubSpotMeeting url="https://meetings-eu1.hubspot.com/danielle-harinck?embed=true" />
        <HubSpotMeeting url="https://meetings-eu1.hubspot.com/zenayda?embed=true" />
      </div>
    </main>
  )
}
