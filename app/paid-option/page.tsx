import { HubSpotFormEmbed } from '@/components/apply/HubSpotFormEmbed'

const PAID_SPOT_FORM_ID = '600aae72-5ff4-4663-9a89-bcee4155a3bc'

export default function PaidOptionPage() {
  return (
    <main style={{ padding: '48px 48px 96px' }}>
      <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
        programme option
      </span>
      <h1
        className="first-letter-italic"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 42, margin: '10px 0 20px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
      >
        join via a paid spot.
      </h1>
      <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--eq-blue)', opacity: 0.8, marginBottom: 40, maxWidth: '58ch' }}>
        alongside our subsidised programme, we occasionally offer a limited number of paid spots.
        candidates are still screened through the same process — expressing interest here does not guarantee a place.
        if a paid spot becomes available and you meet our criteria, we will be in touch.
      </p>

      <HubSpotFormEmbed formId={PAID_SPOT_FORM_ID} programName="paid spot" portalId="26107053" />
    </main>
  )
}
