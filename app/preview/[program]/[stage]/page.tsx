import { notFound } from 'next/navigation'
import { getProgramConfig } from '@/lib/config/programs'
import { getStageDisplay } from '@/lib/hubspot/stage-map'
import { MatchProgress } from '@/components/dashboard/MatchProgress'
import { NextActionPanel } from '@/components/dashboard/NextActionPanel'
import { AssessmentButton } from '@/components/dashboard/AssessmentButton'
import { DenialView } from '@/components/dashboard/DenialView'
import type { ProgramSlug } from '@/lib/types'

interface Props {
  params: { program: string; stage: string }
}

export default function PreviewPage({ params }: Props) {
  let programConfig
  try {
    programConfig = getProgramConfig(params.program as ProgramSlug)
  } catch {
    notFound()
  }

  const rawStageDisplay = getStageDisplay(params.stage)
  const stageDisplay = {
    ...rawStageDisplay,
    nextAction: rawStageDisplay.nextAction.replace('{programName}', programConfig.name.toLowerCase()),
  }

  const lang = programConfig.language
  const isDenied = !!stageDisplay.denied

  return (
    <main style={{ padding: '48px 48px 96px' }}>

      {/* Preview banner */}
      <div style={{ background: '#FFF3CD', border: '1px solid #FFC107', borderRadius: 4, padding: '10px 16px', marginBottom: 24, fontSize: 13, color: '#856404', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>⚠️</span>
        <span>
          <strong>preview mode</strong> — stage <code style={{ background: 'rgba(0,0,0,0.08)', padding: '1px 5px', borderRadius: 3 }}>{params.stage}</code> ({stageDisplay.label}) ·{' '}
          <a href="/preview" style={{ color: '#856404' }}>← all previews</a>
        </span>
      </div>

      <a href="/preview" style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}>
        {lang === 'nl' ? '← terug naar overzicht' : '← back to overview'}
      </a>

      <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 32 }}>
        {programConfig.name.toLowerCase()}
      </h1>

      {isDenied ? (
        <DenialView
          currentProgram={params.program as ProgramSlug}
          programName={programConfig.name.toLowerCase()}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <NextActionPanel
            stageDisplay={stageDisplay}
            lang={lang}
            bookingUrl={stageDisplay.hasBooking ? programConfig.intakeBookingUrl : undefined}
            screeningCallUrl={stageDisplay.hasScreeningCall ? programConfig.screeningCallUrl : undefined}
          />

          {stageDisplay.hasBooking && (
            <AssessmentButton url="#" lang={lang} />
          )}

          <MatchProgress stageDisplay={stageDisplay} lang={lang} />

          <section>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 22, letterSpacing: '-0.02em', marginBottom: 16 }}>
              {lang === 'nl' ? 'jouw aanmelding' : 'your application'}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.5 }}>
              application fields are shown here when a real applicant is logged in.
            </p>
          </section>
        </div>
      )}
    </main>
  )
}
