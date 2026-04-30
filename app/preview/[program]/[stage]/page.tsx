// Preview page — shows BOTH the dashboard overview AND the application detail view
// for a given programme + stage. No auth or HubSpot data needed.

import { notFound } from 'next/navigation'
import { getProgramConfig } from '@/lib/config/programs'
import { getStageDisplay } from '@/lib/hubspot/stage-map'
import { NextStepBanner } from '@/components/dashboard/NextStepBanner'
import { ApplicationTimeline } from '@/components/dashboard/ApplicationTimeline'
import { StatusPill } from '@/components/dashboard/StatusPill'
import { MatchProgress } from '@/components/dashboard/MatchProgress'
import { NextActionPanel } from '@/components/dashboard/NextActionPanel'
import { DenialView } from '@/components/dashboard/DenialView'
import type { ApplicationDeal, ProgramSlug } from '@/lib/types'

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
  const isNl = lang === 'nl'
  const isDenied = !!stageDisplay.denied
  const programSlug = params.program as ProgramSlug
  const programName = params.program.replace(/-/g, ' ')
  const stageLabel = isNl && isDenied ? 'geen match' : stageDisplay.label

  // Mock deal for components that expect an ApplicationDeal
  const mockDeal: ApplicationDeal = {
    id: 'preview',
    program: programSlug,
    stageId: params.stage,
    brainsFirstUrl: null,
    stageDisplay,
    stageHistory: [],
  }

  return (
    <div>
      {/* ── Preview nav bar ─────────────────────────────────────────────── */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: '#1a1a2e',
        color: '#fff',
        padding: '10px 24px',
        fontSize: 12,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <a href="/preview" style={{ color: '#FFC107', textDecoration: 'none', fontWeight: 600 }}>
            ← all previews
          </a>
          <span style={{ opacity: 0.4 }}>|</span>
          <span style={{ opacity: 0.7 }}>{programConfig.name}</span>
          <span style={{ opacity: 0.4 }}>·</span>
          <span style={{ color: '#FFC107' }}>{stageLabel}</span>
          <span style={{ opacity: 0.4 }}>·</span>
          <code style={{ opacity: 0.5, fontSize: 11 }}>{params.stage}</code>
        </div>
        <div style={{ display: 'flex', gap: 16, fontSize: 11, opacity: 0.6 }}>
          <a href="#dashboard-view" style={{ color: '#fff', textDecoration: 'none' }}>dashboard</a>
          <a href="#detail-view" style={{ color: '#fff', textDecoration: 'none' }}>detail</a>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 1 — Dashboard overview  (/dashboard)
      ════════════════════════════════════════════════════════════════════ */}
      <div id="dashboard-view" style={{ borderBottom: '3px solid #FFC107' }}>
        <div style={{
          background: '#FFF3CD',
          padding: '8px 20px',
          fontSize: 11,
          color: '#856404',
          letterSpacing: '0.08em',
          textTransform: 'uppercase' as const,
          fontWeight: 600,
        }}>
          page 1 of 2 &nbsp;·&nbsp; dashboard overview &nbsp;·&nbsp; /dashboard
        </div>

        <main style={{ padding: '48px 48px 96px' }}>
          <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
            {isNl ? 'welkom terug' : 'welcome back'}
          </span>
          <h1
            className="first-letter-italic"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 48, margin: '10px 0 32px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
          >
            {isNl ? 'hoi naam.' : 'hi name.'}
          </h1>

          {/* profile incomplete banner — shown as example (hidden on denied stages) */}
          {!isDenied && (
            <>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 24px',
                marginBottom: 28,
                background: '#FEE937',
                color: 'var(--eq-blue)',
                fontSize: 14,
                gap: 16,
                opacity: 0.4,
              }}>
                <span>
                  <strong style={{ fontWeight: 600 }}>
                    {isNl ? 'je profiel is niet compleet.' : 'your profile is incomplete.'}
                  </strong>
                  {' '}
                  {isNl
                    ? 'het invullen van de ontbrekende velden helpt ons de juiste match voor jou te vinden.'
                    : 'filling in the missing fields helps us find the right match for you.'}
                </span>
                <span style={{ whiteSpace: 'nowrap', opacity: 0.75 }}>
                  {isNl ? 'vul je profiel in →' : 'complete your profile →'}
                </span>
              </div>
              <p style={{ fontSize: 11, opacity: 0.4, marginTop: -20, marginBottom: 28 }}>↑ profile incomplete banner (shown when fields are missing)</p>
            </>
          )}

          <NextStepBanner deal={mockDeal} lang={lang} />

          <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 36 }}>
            <div>
              <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
                {isNl ? 'jouw voortgang' : 'your progress'}
              </span>
              <ApplicationTimeline stageId={params.stage} lang={lang} />
            </div>

            <aside>
              <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
                {isNl ? 'aanmelding details' : 'application details'}
              </span>
              <div style={{ background: '#fff', border: '1px solid #E7E3D8', padding: 28, marginTop: 14 }}>
                <div style={{ display: 'grid', gap: 14, fontSize: 14 }}>
                  <div>
                    <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>status</div>
                    <StatusPill label={stageLabel} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>
                      {isNl ? 'programma' : 'programme'}
                    </div>
                    <span>{programName}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>
                      {isNl ? 'fase' : 'stage'}
                    </div>
                    <span>{stageLabel}</span>
                  </div>
                </div>
              </div>
              <a
                href="#detail-view"
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '100%', marginTop: 14, padding: '13px 22px',
                  border: '1px solid var(--eq-blue)', background: 'transparent',
                  color: 'var(--eq-blue)', fontSize: 14, textDecoration: 'none',
                  fontFamily: 'var(--font-sans)',
                }}
              >
                {isNl ? 'bekijk aanmelding →' : 'view full application →'}
              </a>
            </aside>
          </div>
        </main>
      </div>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 2 — Application detail page  (/dashboard/[program])
      ════════════════════════════════════════════════════════════════════ */}
      <div id="detail-view">
        <div style={{
          background: '#FFF3CD',
          padding: '8px 20px',
          fontSize: 11,
          color: '#856404',
          letterSpacing: '0.08em',
          textTransform: 'uppercase' as const,
          fontWeight: 600,
        }}>
          page 2 of 2 &nbsp;·&nbsp; application detail &nbsp;·&nbsp; /dashboard/{params.program}
        </div>

        <main style={{ padding: '48px 48px 96px' }}>
          <a href="#dashboard-view" style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, display: 'block', marginBottom: 24, textDecoration: 'none' }}>
            {isNl ? '← terug naar overzicht' : '← back to overview'}
          </a>

          <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 32 }}>
            {programConfig.name.toLowerCase()}
          </h1>

          {isDenied ? (
            <DenialView
              currentProgram={programSlug}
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

              <MatchProgress stageDisplay={stageDisplay} lang={lang} />

              <section>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 22, letterSpacing: '-0.02em', marginBottom: 16 }}>
                  {isNl ? 'jouw aanmelding' : 'your application'}
                </h2>
                <p style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.45 }}>
                  [ application fields are shown here for real applicants ]
                </p>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
