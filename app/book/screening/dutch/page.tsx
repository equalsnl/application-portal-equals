import { HubSpotMeeting } from '@/components/booking/HubSpotMeeting'

export default function DutchScreeningPage() {
  const url = process.env.NEXT_PUBLIC_BOOKING_DUTCH_SCREENING

  return (
    <main style={{ padding: '48px 48px 96px' }}>
      <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
        your application
      </span>
      <h1
        className="first-letter-italic"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 42, margin: '10px 0 12px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
      >
        schedule a screening call.
      </h1>
      <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--eq-blue)', opacity: 0.8, marginBottom: 48, maxWidth: '52ch' }}>
        pick a time that works for you and book your screening call directly.
      </p>

      {url && <HubSpotMeeting url={url} />}
    </main>
  )
}
