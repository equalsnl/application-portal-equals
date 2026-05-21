// Multi-programme dashboard preview.
// Pass programmes + stages via query params:
//   ?eit=167800762&dutch-it=2284291317&childcare=2220476656&engineering=2657348806
// Any combination of 1–4 programmes works. Unrecognised params are ignored.
// No params = show preset selector.

import { getStageDisplay } from '@/lib/hubspot/stage-map'
import { getProgramConfig } from '@/lib/config/programs'
import { StatusPill } from '@/components/dashboard/StatusPill'
import { ApplicationTimeline } from '@/components/dashboard/ApplicationTimeline'
import { NextStepBanner } from '@/components/dashboard/NextStepBanner'
import type { ApplicationDeal, ProgramSlug } from '@/lib/types'

// Readable programme labels for the URL param names
const PARAM_TO_SLUG: Record<string, ProgramSlug> = {
  'eit':         'equals-in-tech',
  'dutch-it':    'dutch-it',
  'childcare':   'childcare',
  'engineering': 'engineering',
  'healthcare':  'healthcare',
}

const PRESETS = [
  {
    label: 'Dutch IT + Engineering',
    params: 'dutch-it=2284291317&engineering=3165643998',
    description: 'Both programmes at early stages',
  },
  {
    label: 'Dutch IT (intake) + Childcare (waiting list)',
    params: 'dutch-it=589141948&childcare=3167554781',
    description: 'Two programmes at different stages',
  },
  {
    label: 'EiT + Dutch IT + Engineering',
    params: 'eit=3466585318&dutch-it=631881951&engineering=2657348810',
    description: 'Three programmes',
  },
  {
    label: 'All four programmes',
    params: 'eit=331979759&dutch-it=589141948&childcare=635379176&engineering=2657348810',
    description: 'All four programmes at mid-to-late stages',
  },
  {
    label: 'Mixed — one denied',
    params: 'dutch-it=589141956&engineering=3165643998&childcare=635379175',
    description: 'One programme denied, two active',
  },
  {
    label: 'Healthcare + Dutch IT',
    params: 'healthcare=5272071401&dutch-it=2284291317',
    description: 'Healthcare alongside a language programme',
  },
  {
    label: 'Healthcare (waiting list) + Childcare',
    params: 'healthcare=5272071402&childcare=589141948',
    description: 'Healthcare waiting list with another programme at intake',
  },
]

interface Props {
  searchParams: Record<string, string>
}

export default function MultiPreview({ searchParams }: Props) {
  // Collect any programme entries from query params
  const entries = Object.entries(PARAM_TO_SLUG)
    .filter(([param]) => searchParams[param])
    .map(([param, slug]) => {
      const stageId = searchParams[param]
      const raw = getStageDisplay(stageId)
      const programConfig = getProgramConfig(slug)
      const stageDisplay = {
        ...raw,
        nextAction: raw.nextAction.replace('{programName}', programConfig.name.toLowerCase()),
      }
      const isNl = programConfig.language === 'nl'
      const isDenied = !!stageDisplay.denied
      const stageLabel = isNl && isDenied ? 'geen match' : stageDisplay.label
      const mockDeal: ApplicationDeal = {
        id: `preview-${slug}`,
        program: slug,
        stageId,
        brainsFirstUrl: null,
        stageDisplay,
        stageHistory: [],
      }
      return { param, slug, stageId, stageDisplay, stageLabel, programConfig, isNl, isDenied, mockDeal }
    })

  const hasPrograms = entries.length > 0

  return (
    <div>
      {/* ── sticky nav ──────────────────────────────────────────────────── */}
      <div style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: '#1a1a2e', color: '#fff',
        padding: '10px 24px', fontSize: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <a href="/preview" style={{ color: '#FFC107', textDecoration: 'none', fontWeight: 600 }}>← all previews</a>
          <span style={{ opacity: 0.4 }}>|</span>
          <span style={{ color: '#FFC107' }}>multi-programme preview</span>
          {hasPrograms && (
            <>
              <span style={{ opacity: 0.4 }}>·</span>
              <span style={{ opacity: 0.6 }}>{entries.length} programme{entries.length > 1 ? 's' : ''}</span>
            </>
          )}
        </div>
        <a href="/preview/multi-programme" style={{ color: '#fff', opacity: 0.5, textDecoration: 'none', fontSize: 11 }}>
          change preset →
        </a>
      </div>

      {!hasPrograms ? (
        /* ── Preset selector ────────────────────────────────────────────── */
        <main style={{ padding: '48px 48px 96px', maxWidth: 700 }}>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 8 }}>
            multi-programme preview
          </h1>
          <p style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.55, marginBottom: 40 }}>
            pick a preset below, or build your own URL by adding query params.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 48 }}>
            {PRESETS.map((p) => (
              <a
                key={p.params}
                href={`/preview/multi-programme?${p.params}`}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '16px 20px', border: '1px solid #E7E3D8',
                  color: 'var(--eq-blue)', textDecoration: 'none', gap: 16,
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 3 }}>{p.label}</div>
                  <div style={{ fontSize: 12, opacity: 0.5 }}>{p.description}</div>
                </div>
                <span style={{ opacity: 0.4, flexShrink: 0 }}>→</span>
              </a>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #E7E3D8', paddingTop: 28 }}>
            <p style={{ fontSize: 12, color: 'var(--eq-blue)', opacity: 0.5, marginBottom: 12 }}>
              build your own — add any of these params to the URL:
            </p>
            <code style={{ fontSize: 11, display: 'block', background: '#f4f2ed', padding: '12px 16px', lineHeight: 2 }}>
              /preview/multi-programme?eit=&lt;stageId&gt;&amp;dutch-it=&lt;stageId&gt;&amp;childcare=&lt;stageId&gt;&amp;engineering=&lt;stageId&gt;
            </code>
            <p style={{ fontSize: 12, color: 'var(--eq-blue)', opacity: 0.45, marginTop: 8 }}>
              stage IDs are listed on the <a href="/preview" style={{ color: 'var(--eq-blue)' }}>preview index</a>.
            </p>
          </div>
        </main>
      ) : (
        /* ── Dashboard preview ──────────────────────────────────────────── */
        <>
          <div style={{
            background: '#FFF3CD', padding: '8px 20px',
            fontSize: 11, color: '#856404',
            letterSpacing: '0.08em', textTransform: 'uppercase' as const, fontWeight: 600,
          }}>
            dashboard overview · /dashboard · {entries.length} programme{entries.length > 1 ? 's' : ''}
          </div>

          <main style={{ padding: '48px 48px 96px' }}>
            <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
              welcome back
            </span>
            <h1
              className="first-letter-italic"
              style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 48, margin: '10px 0 32px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
            >
              hi name.
            </h1>

            {/* single programme — current layout */}
            {entries.length === 1 && (
              <>
                <NextStepBanner deal={entries[0].mockDeal} lang={entries[0].programConfig.language} />
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 36 }}>
                  <div>
                    <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
                      your progress
                    </span>
                    <ApplicationTimeline stageId={entries[0].stageId} lang={entries[0].programConfig.language} />
                  </div>
                  <aside>
                    <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
                      application details
                    </span>
                    <div style={{ background: '#fff', border: '1px solid #E7E3D8', padding: 28, marginTop: 14 }}>
                      <div style={{ display: 'grid', gap: 14, fontSize: 14 }}>
                        <div>
                          <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>status</div>
                          <StatusPill label={entries[0].stageLabel} />
                        </div>
                        <div>
                          <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>programme</div>
                          <span>{entries[0].slug.replace(/-/g, ' ')}</span>
                        </div>
                        <div>
                          <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', opacity: 0.65, marginBottom: 4 }}>stage</div>
                          <span>{entries[0].stageLabel}</span>
                        </div>
                      </div>
                    </div>
                    <a
                      href={`/preview/${entries[0].slug}/${entries[0].stageId}`}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '100%', marginTop: 14, padding: '13px 22px',
                        border: '1px solid var(--eq-blue)', background: 'transparent',
                        color: 'var(--eq-blue)', fontSize: 14, textDecoration: 'none',
                        fontFamily: 'var(--font-sans)',
                      }}
                    >
                      view full application →
                    </a>
                  </aside>
                </div>
              </>
            )}

            {/* multiple programmes — card list */}
            {entries.length > 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {entries.map((e) => (
                  <div
                    key={e.slug}
                    style={{
                      border: '1px solid #E7E3D8',
                      padding: '24px 28px',
                      display: 'grid',
                      gridTemplateColumns: '1fr auto',
                      alignItems: 'center',
                      gap: 24,
                      opacity: e.isDenied ? 0.55 : 1,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase' as const, opacity: 0.55, marginBottom: 6 }}>
                        programme
                      </div>
                      <div
                        className="first-letter-italic"
                        style={{ fontFamily: 'var(--font-serif)', fontSize: 20, letterSpacing: '-0.02em', marginBottom: 10 }}
                      >
                        {e.programConfig.name.toLowerCase()}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' as const }}>
                        <StatusPill label={e.stageLabel} />
                        {e.stageDisplay.matchPercent !== undefined && !e.isDenied && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 80, height: 3, background: '#E7E3D8', borderRadius: 2, overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${e.stageDisplay.matchPercent}%`, background: 'var(--eq-blue)', borderRadius: 2 }} />
                            </div>
                            <span style={{ fontSize: 11, opacity: 0.5 }}>{e.stageDisplay.matchPercent}%</span>
                          </div>
                        )}
                      </div>
                      {!e.isDenied && (
                        <p style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, marginTop: 10, marginBottom: 0, maxWidth: '60ch' }}>
                          {e.stageDisplay.nextAction}
                        </p>
                      )}
                    </div>
                    <a
                      href={`/preview/${e.slug}/${e.stageId}`}
                      style={{
                        padding: '11px 22px', border: '1px solid var(--eq-blue)',
                        background: 'transparent', color: 'var(--eq-blue)',
                        fontSize: 13, textDecoration: 'none', whiteSpace: 'nowrap' as const,
                        fontFamily: 'var(--font-sans)',
                      }}
                    >
                      view application →
                    </a>
                  </div>
                ))}
              </div>
            )}
          </main>
        </>
      )}
    </div>
  )
}
