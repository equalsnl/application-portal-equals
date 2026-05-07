'use client'

import { useEffect, useRef, useState } from 'react'
import { EXAM_SECTIONS } from '@/lib/exam/questions'
import type { ExamAnswers, ExamResult, ExamSection, ExamSectionId } from '@/lib/exam/types'

// ── Types ─────────────────────────────────────────────────────────────────────

type Phase =
  | { name: 'intro' }
  | { name: 'section'; sectionIndex: number }
  | { name: 'submitting' }
  | { name: 'result'; result: ExamResult }
  | { name: 'locked' }
  | { name: 'already_done'; result: ExamResult | null }
  | { name: 'error'; message: string }

// ── Helpers ───────────────────────────────────────────────────────────────────

const SECTION_LABELS: Record<ExamSectionId, string> = {
  luister_a1: 'Luister A1',
  luister_a2: 'Luister A2',
  lees_a1: 'Lees A1',
  lees_a2: 'Lees A2',
  schrijf_a1: 'Schrijf A1',
  schrijf_a2: 'Schrijf A2',
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.round((current / total) * 100)
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.55, marginBottom: 8 }}>
        <span>section {current} of {total}</span>
        <span>{pct}%</span>
      </div>
      <div style={{ height: 3, background: '#E7E3D8', width: '100%' }}>
        <div style={{ height: 3, background: 'var(--eq-blue)', width: `${pct}%`, transition: 'width 0.4s ease' }} />
      </div>
    </div>
  )
}

function SectionTitle({ section }: { section: ExamSection }) {
  return (
    <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 28, letterSpacing: '-0.02em', marginBottom: 24 }}>
      {section.title.toLowerCase()}
    </h2>
  )
}

function AudioPlayer({ url }: { url: string }) {
  return (
    <div style={{ background: '#F7F5EF', padding: '20px 24px', marginBottom: 28 }}>
      <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: 12 }}>
        luisterfragment
      </p>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio controls style={{ width: '100%' }}>
        <source src={url} type="audio/mpeg" />
      </audio>
    </div>
  )
}

function ReadingText({ text, vocabulary }: { text: string; vocabulary?: { term: string; definition: string }[] }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ background: '#F7F5EF', padding: '24px 28px', marginBottom: vocabulary ? 0 : 0 }}>
        {text.split('\n\n').map((para, i) => (
          <p key={i} style={{ fontSize: 14, lineHeight: 1.75, marginBottom: i < text.split('\n\n').length - 1 ? 16 : 0, color: 'var(--eq-blue)' }}>
            {para.split('\n').map((line, j, arr) => (
              <span key={j}>
                {line.startsWith('Minder') || line.startsWith('Nederlanders') ? <strong>{line}</strong> : line}
                {j < arr.length - 1 && <br />}
              </span>
            ))}
          </p>
        ))}
      </div>
      {vocabulary && vocabulary.length > 0 && (
        <div style={{ border: '1px solid #E7E3D8', borderTop: 0, padding: '16px 28px' }}>
          <p style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.5, marginBottom: 12 }}>
            woordenlijst
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 20px', fontSize: 13 }}>
            {vocabulary.map((v) => (
              <>
                <span key={v.term + '_t'} style={{ fontWeight: 500, opacity: 0.85, whiteSpace: 'nowrap' }}>{v.term}</span>
                <span key={v.term + '_d'} style={{ opacity: 0.65 }}>{v.definition}</span>
              </>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MCQuestion({
  q, value, onChange,
}: {
  q: { id: string; question: string; options: { value: string; label: string }[] }
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div style={{ marginBottom: 28 }}>
      <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 12, lineHeight: 1.5 }}>{q.question}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {q.options.map((opt) => {
          const isSelected = value === opt.value
          return (
            <label
              key={opt.value}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
                border: `1px solid ${isSelected ? 'var(--eq-blue)' : '#E7E3D8'}`,
                background: isSelected ? 'var(--eq-blue)' : '#fff',
                color: isSelected ? '#fff' : 'var(--eq-blue)',
                cursor: 'pointer', fontSize: 14, transition: 'all 0.15s',
              }}
            >
              <input
                type="radio"
                name={q.id}
                value={opt.value}
                checked={isSelected}
                onChange={() => onChange(opt.value)}
                style={{ display: 'none' }}
              />
              <span style={{
                width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                border: `1.5px solid ${isSelected ? '#fff' : 'var(--eq-blue)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {isSelected && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
              </span>
              {opt.label}
            </label>
          )
        })}
      </div>
    </div>
  )
}

function MatchQuestion({
  items, options, values, onChange,
}: {
  items: { id: string; label: string }[]
  options: { value: string; label: string }[]
  values: Record<string, string>
  onChange: (itemId: string, optionValue: string) => void
}) {
  return (
    <div style={{ marginBottom: 28 }}>
      <p style={{ fontSize: 13, opacity: 0.6, marginBottom: 16 }}>
        Zoek bij elkaar. Selecteer de juiste combinatie.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((item) => (
          <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'center' }}>
            <div style={{ padding: '11px 16px', background: '#F7F5EF', fontSize: 14, fontWeight: 500 }}>
              {item.label}
            </div>
            <select
              value={values[item.id] ?? ''}
              onChange={(e) => onChange(item.id, e.target.value)}
              style={{
                padding: '11px 16px', border: `1px solid ${values[item.id] ? 'var(--eq-blue)' : '#E7E3D8'}`,
                background: '#fff', fontSize: 14, color: 'var(--eq-blue)',
                fontFamily: 'var(--font-sans)', cursor: 'pointer', appearance: 'none',
              }}
            >
              <option value="">kies...</option>
              {options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Section renderer ──────────────────────────────────────────────────────────

function SectionView({
  section,
  answers,
  onAnswerChange,
  onNext,
  isLast,
  sectionIndex,
  totalSections,
}: {
  section: ExamSection
  answers: ExamAnswers
  onAnswerChange: (id: string, value: string) => void
  onNext: () => void
  isLast: boolean
  sectionIndex: number
  totalSections: number
}) {
  // Check if all required questions have an answer
  const allAnswered = section.questions.every((q) => {
    if (q.type === 'mc') return !!answers[q.id]
    if (q.type === 'match') return q.items.every((item) => !!answers[item.id])
    if (q.type === 'writing_sentences') return q.prompts.every((p) => (answers[p.id] ?? '').trim().length > 0)
    if (q.type === 'writing_free') return (answers[q.id] ?? '').trim().length > 0
    if (q.type === 'writing_email') return (answers[q.id] ?? '').trim().length > 0
    return true
  })

  return (
    <div>
      <ProgressBar current={sectionIndex + 1} total={totalSections} />
      <SectionTitle section={section} />

      {section.audioUrl && <AudioPlayer url={section.audioUrl} />}
      {section.context && (
        <p style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--eq-blue)', opacity: 0.8, marginBottom: 28, lineHeight: 1.6 }}>
          {section.context}
        </p>
      )}
      {section.readingText && (
        <ReadingText text={section.readingText} vocabulary={section.vocabulary} />
      )}
      {section.exerciseLabel && (
        <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: 20 }}>
          {section.exerciseLabel}
        </p>
      )}

      {section.questions.map((q, qi) => {
        if (q.type === 'mc') {
          return (
            <MCQuestion
              key={q.id}
              q={q}
              value={answers[q.id] ?? ''}
              onChange={(v) => onAnswerChange(q.id, v)}
            />
          )
        }

        if (q.type === 'match') {
          return (
            <div key={`match_${qi}`}>
              <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: 20, marginTop: 32 }}>
                oefening 2 — zoek bij elkaar
              </p>
              <MatchQuestion
                items={q.items}
                options={q.options}
                values={Object.fromEntries(q.items.map((item) => [item.id, answers[item.id] ?? '']))}
                onChange={(itemId, val) => onAnswerChange(itemId, val)}
              />
            </div>
          )
        }

        if (q.type === 'writing_sentences') {
          return (
            <div key={`ws_${qi}`}>
              <p style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 12, fontWeight: 500 }}>{q.instruction}</p>
              <p style={{ fontSize: 13, opacity: 0.65, fontStyle: 'italic', marginBottom: 24 }}>{q.example}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {q.prompts.map((p) => (
                  <div key={p.id}>
                    <p style={{ fontSize: 13, opacity: 0.7, marginBottom: 6 }}>{p.prompt}</p>
                    <input
                      type="text"
                      value={answers[p.id] ?? ''}
                      onChange={(e) => onAnswerChange(p.id, e.target.value)}
                      placeholder="Schrijf je antwoord hier..."
                      style={{
                        width: '100%', padding: '11px 16px', border: '1px solid #E7E3D8',
                        fontSize: 14, fontFamily: 'var(--font-sans)', color: 'var(--eq-blue)',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )
        }

        if (q.type === 'writing_free') {
          return (
            <div key={q.id} style={{ marginTop: 32 }}>
              <p style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 20, fontWeight: 500 }}>{q.instruction}</p>
              <textarea
                value={answers[q.id] ?? ''}
                onChange={(e) => onAnswerChange(q.id, e.target.value)}
                placeholder="Schrijf hier minimaal 4 zinnen..."
                rows={6}
                style={{
                  width: '100%', padding: '14px 16px', border: '1px solid #E7E3D8',
                  fontSize: 14, fontFamily: 'var(--font-sans)', color: 'var(--eq-blue)',
                  resize: 'vertical', boxSizing: 'border-box', lineHeight: 1.6,
                }}
              />
            </div>
          )
        }

        if (q.type === 'writing_email') {
          return (
            <div key={q.id}>
              <p style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>{q.scenario}</p>
              <ul style={{ fontSize: 14, lineHeight: 1.7, marginBottom: 16, paddingLeft: 20 }}>
                {q.bulletPoints.map((bp, i) => <li key={i}>{bp}</li>)}
              </ul>
              <p style={{ fontSize: 13, opacity: 0.65, marginBottom: 24, fontStyle: 'italic' }}>{q.lengthInstruction}</p>
              <div style={{ border: '1px solid #E7E3D8', padding: 0, background: '#fff' }}>
                {/* Email header */}
                <div style={{ borderBottom: '1px solid #E7E3D8', padding: '12px 16px', display: 'grid', gap: 8, fontSize: 13 }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <span style={{ opacity: 0.5, minWidth: 60 }}>Aan:</span>
                    <span style={{ opacity: 0.7 }}>{q.emailTemplate.to}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <span style={{ opacity: 0.5, minWidth: 60 }}>Onderwerp:</span>
                    <span style={{ opacity: 0.7 }}>{q.emailTemplate.subject}</span>
                  </div>
                </div>
                <div style={{ padding: '16px 16px 4px' }}>
                  <p style={{ fontSize: 13, opacity: 0.6, marginBottom: 8 }}>Beste Amber,</p>
                  <textarea
                    value={answers[q.id] ?? ''}
                    onChange={(e) => onAnswerChange(q.id, e.target.value)}
                    placeholder="Schrijf je e-mail hier (5–10 zinnen)..."
                    rows={8}
                    style={{
                      width: '100%', border: 'none', outline: 'none',
                      fontSize: 14, fontFamily: 'var(--font-sans)', color: 'var(--eq-blue)',
                      resize: 'vertical', lineHeight: 1.7, boxSizing: 'border-box',
                    }}
                  />
                  <p style={{ fontSize: 13, opacity: 0.6, marginTop: 4, marginBottom: 16 }}>Vriendelijke groet,</p>
                </div>
              </div>
            </div>
          )
        }

        return null
      })}

      <div style={{ marginTop: 40, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onNext}
          disabled={!allAnswered}
          style={{
            padding: '13px 32px',
            background: allAnswered ? 'var(--eq-blue)' : '#E7E3D8',
            color: allAnswered ? '#fff' : 'var(--eq-blue)',
            border: 'none', fontSize: 14, fontFamily: 'var(--font-sans)',
            cursor: allAnswered ? 'pointer' : 'not-allowed',
            opacity: allAnswered ? 1 : 0.5,
            transition: 'all 0.15s',
          }}
        >
          {isLast ? 'submit →' : 'next →'}
        </button>
      </div>
    </div>
  )
}

// ── Result view ───────────────────────────────────────────────────────────────

function ResultView({ result }: { result: ExamResult }) {
  const pct = Math.round((result.totalScore / result.maxScore) * 100)
  const sections = Object.entries(result.sectionScores) as [ExamSectionId, { score: number; max: number }][]

  return (
    <div>
      <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
        result
      </span>
      <h1
        className="first-letter-italic"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 42, margin: '10px 0 8px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
      >
        test complete.
      </h1>
      <p style={{ fontSize: 14, opacity: 0.65, marginBottom: 40 }}>
        your result has been saved. the team will review it alongside your application.
      </p>

      {/* Score card */}
      <div style={{ background: 'var(--eq-blue)', color: '#fff', padding: '32px 36px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 32 }}>
        <div>
          <div style={{ fontSize: 56, fontFamily: 'var(--font-serif)', fontWeight: 500, lineHeight: 1 }}>{result.languageLevel}</div>
          <div style={{ fontSize: 14, opacity: 0.65, marginTop: 4 }}>language level</div>
        </div>
        <div style={{ width: 1, alignSelf: 'stretch', background: 'rgba(255,255,255,0.2)' }} />
        <div>
          <div style={{ fontSize: 42, fontFamily: 'var(--font-serif)', fontWeight: 500, lineHeight: 1 }}>{result.totalScore}<span style={{ fontSize: 20, opacity: 0.6 }}>/{result.maxScore}</span></div>
          <div style={{ fontSize: 14, opacity: 0.65, marginTop: 4 }}>{pct}% total score</div>
        </div>
      </div>

      {/* Section breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 32 }}>
        {sections.map(([sectionId, { score, max }]) => (
          <div key={sectionId} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 0', borderBottom: '1px solid #E7E3D8', fontSize: 14 }}>
            <span style={{ minWidth: 100, opacity: 0.65 }}>{SECTION_LABELS[sectionId]}</span>
            <div style={{ flex: 1, height: 4, background: '#E7E3D8' }}>
              <div style={{ height: 4, background: 'var(--eq-blue)', width: `${(score / max) * 100}%` }} />
            </div>
            <span style={{ minWidth: 60, textAlign: 'right', opacity: 0.8 }}>{score} / {max}</span>
          </div>
        ))}
      </div>

      {result.flagged && (
        <div style={{ background: '#FFF3CD', border: '1px solid #FFC107', padding: '12px 18px', fontSize: 13, color: '#856404' }}>
          ⚠️ you switched tabs during the test. this has been noted.
        </div>
      )}
    </div>
  )
}

// ── Main exam component ───────────────────────────────────────────────────────

export default function ExamPage() {
  const [phase, setPhase] = useState<Phase>({ name: 'intro' })
  const [answers, setAnswers] = useState<ExamAnswers>({})
  const answersRef = useRef<ExamAnswers>({})
  const tabSwitches = useRef(0)
  const [warningVisible, setWarningVisible] = useState(false)

  // Keep answersRef current so the tab-switch handler always sends the latest answers
  useEffect(() => { answersRef.current = answers }, [answers])

  // ── Tab-switch detection ────────────────────────────────────────────────────
  useEffect(() => {
    if (phase.name !== 'section') return

    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabSwitches.current += 1
        if (tabSwitches.current === 1) {
          setWarningVisible(true)
        } else if (tabSwitches.current >= 2) {
          // Auto-submit with locked state
          setPhase({ name: 'locked' })
          handleSubmit(true)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase.name])

  const handleAnswerChange = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmit = async (forced = false) => {
    if (!forced) setPhase({ name: 'submitting' })

    try {
      const res = await fetch('/api/exam/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: answersRef.current, tabSwitches: tabSwitches.current }),
      })

      if (res.status === 409) {
        setPhase({ name: 'already_done', result: null })
        return
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setPhase({ name: 'error', message: data.error ?? 'something went wrong' })
        return
      }

      const { result } = await res.json()
      setPhase({ name: 'result', result })
    } catch {
      setPhase({ name: 'error', message: 'something went wrong while saving' })
    }
  }

  const handleNext = (sectionIndex: number) => {
    const isLast = sectionIndex === EXAM_SECTIONS.length - 1
    if (isLast) {
      handleSubmit()
    } else {
      setPhase({ name: 'section', sectionIndex: sectionIndex + 1 })
      window.scrollTo(0, 0)
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <main style={{ padding: '48px 48px 96px', maxWidth: 740 }}>

      {/* Tab-switch warning banner */}
      {warningVisible && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
          background: '#C0392B', color: '#fff', padding: '14px 24px',
          fontSize: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>⚠️ you left the test page. do it again and your test will be submitted automatically.</span>
          <button
            onClick={() => setWarningVisible(false)}
            style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 18, padding: '0 8px' }}
          >
            ×
          </button>
        </div>
      )}

      {phase.name === 'intro' && (
        <div>
          <h1
            className="first-letter-italic"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 42, margin: '0 0 12px', letterSpacing: '-0.02em', lineHeight: 1.0 }}
          >
            dutch language test.
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--eq-blue)', opacity: 0.8, marginBottom: 36, maxWidth: '52ch' }}>
            this test has 6 sections: listening (A1 and A2), reading (A1 and A2) and writing (A1 and A2). it takes about 45 minutes.
          </p>

          <div style={{ background: '#F7F5EF', padding: '24px 28px', marginBottom: 36 }}>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>before you start:</p>
            <ul style={{ fontSize: 14, lineHeight: 1.8, paddingLeft: 20, color: 'var(--eq-blue)', opacity: 0.85 }}>
              <li>you cannot go back to a previous section.</li>
              <li>this test can only be taken once.</li>
              <li>make sure you complete the test in one go.</li>
              <li>stay on this page — switching tabs is registered. if you switch twice, your test is submitted automatically.</li>
              <li>make sure your sound is on for the listening exercises.</li>
            </ul>
          </div>

          <button
            onClick={() => setPhase({ name: 'section', sectionIndex: 0 })}
            style={{
              padding: '14px 40px', background: 'var(--eq-blue)', color: '#fff',
              border: 'none', fontSize: 15, fontFamily: 'var(--font-sans)', cursor: 'pointer',
            }}
          >
            start the test →
          </button>
        </div>
      )}

      {phase.name === 'section' && (
        <SectionView
          section={EXAM_SECTIONS[phase.sectionIndex]}
          answers={answers}
          onAnswerChange={handleAnswerChange}
          onNext={() => handleNext(phase.sectionIndex)}
          isLast={phase.sectionIndex === EXAM_SECTIONS.length - 1}
          sectionIndex={phase.sectionIndex}
          totalSections={EXAM_SECTIONS.length}
        />
      )}

      {phase.name === 'submitting' && (
        <div style={{ padding: '80px 0', textAlign: 'center' }}>
          <p style={{ fontSize: 15, opacity: 0.7 }}>saving your test...</p>
        </div>
      )}

      {phase.name === 'locked' && (
        <div style={{ padding: '80px 0', textAlign: 'center' }}>
          <p style={{ fontSize: 15, opacity: 0.7 }}>submitting your test...</p>
        </div>
      )}

      {phase.name === 'result' && <ResultView result={phase.result} />}

      {phase.name === 'already_done' && (
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 16 }}>
            test already submitted.
          </h1>
          <p style={{ fontSize: 14, opacity: 0.7 }}>
            you have already completed this test. it can only be taken once.
          </p>
        </div>
      )}

      {phase.name === 'error' && (
        <div>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, letterSpacing: '-0.02em', marginBottom: 16 }}>
            something went wrong.
          </h1>
          <p style={{ fontSize: 14, opacity: 0.7, marginBottom: 24 }}>{phase.message}</p>
          <button
            onClick={() => setPhase({ name: 'intro' })}
            style={{ fontSize: 14, color: 'var(--eq-blue)', background: 'none', border: '1px solid var(--eq-blue)', padding: '10px 24px', cursor: 'pointer' }}
          >
            try again
          </button>
        </div>
      )}
    </main>
  )
}
