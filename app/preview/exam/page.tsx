// Preview of the exam — no auth, no submission stored.
// Internal use only for reviewing the exam experience.
// Grades locally via gradeExam so you can see the full result flow.
'use client'

import { useEffect, useRef, useState } from 'react'
import { EXAM_SECTIONS } from '@/lib/exam/questions'
import { gradeExam, gradeWritingDetailed } from '@/lib/exam/grading'
import type { WritingGradeDetail } from '@/lib/exam/grading'
import type { ExamAnswers, ExamResult, ExamSection, ExamSectionId } from '@/lib/exam/types'

// ── Types ─────────────────────────────────────────────────────────────────────

type Phase =
  | { name: 'intro' }
  | { name: 'section'; sectionIndex: number }
  | { name: 'submitting' }
  | { name: 'result'; result: ExamResult; detail: WritingGradeDetail }
  | { name: 'locked' }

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
        <span>onderdeel {current} van {total}</span>
        <span>{pct}%</span>
      </div>
      <div style={{ height: 3, background: '#E7E3D8', width: '100%' }}>
        <div style={{ height: 3, background: 'var(--eq-blue)', width: `${pct}%`, transition: 'width 0.4s ease' }} />
      </div>
    </div>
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
      <div style={{ background: '#F7F5EF', padding: '24px 28px' }}>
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
  section, answers, onAnswerChange, onNext, isLast, sectionIndex, totalSections,
}: {
  section: ExamSection
  answers: ExamAnswers
  onAnswerChange: (id: string, value: string) => void
  onNext: () => void
  isLast: boolean
  sectionIndex: number
  totalSections: number
}) {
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
      <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 28, letterSpacing: '-0.02em', marginBottom: 24 }}>
        {section.title.toLowerCase()}
      </h2>

      {section.audioUrl && <AudioPlayer key={section.audioUrl} url={section.audioUrl} />}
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
              <div style={{ border: '1px solid #E7E3D8', background: '#fff' }}>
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

      <div style={{ marginTop: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 12, opacity: 0.45 }}>
          {!allAnswered && 'beantwoord alle vragen om door te gaan'}
        </span>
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
          {isLast ? 'inleveren →' : 'volgende →'}
        </button>
      </div>
    </div>
  )
}

// ── Result view ───────────────────────────────────────────────────────────────

function Check({ ok }: { ok: boolean }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
      background: ok ? '#22c55e' : '#ef4444', color: '#fff', fontSize: 11, fontWeight: 700,
    }}>
      {ok ? '✓' : '✗'}
    </span>
  )
}

function GradingInspector({ detail }: { detail: WritingGradeDetail }) {
  const [open, setOpen] = useState(true)

  return (
    <div style={{ marginTop: 48 }}>
      {/* Header */}
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%',
          background: '#1a1a2e', color: '#FFC107', padding: '12px 18px',
          border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
          letterSpacing: '0.08em', textTransform: 'uppercase',
        }}
      >
        <span>🔍 grading inspector — written sections</span>
        <span>{open ? '▲ inklappen' : '▼ uitklappen'}</span>
      </button>

      {open && (
        <div style={{ border: '1px solid #E7E3D8', borderTop: 0 }}>

          {/* ── Schrijf A1 — sentences ── */}
          <div style={{ padding: '24px 28px', borderBottom: '1px solid #E7E3D8' }}>
            <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.5, marginBottom: 4 }}>
              schrijf a1 — zinnen ({detail.sentences.filter((s) => s.score === 1).length} / 4 punten)
            </p>
            <p style={{ fontSize: 12, opacity: 0.55, marginBottom: 20, fontStyle: 'italic' }}>
              1 punt per zin met juist hulpwerkwoord (heb/hebt/heeft/hebben) én correct voltooid deelwoord.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {detail.sentences.map((s, i) => (
                <div key={i} style={{ background: s.score === 1 ? '#f0fdf4' : '#fef2f2', padding: '14px 18px', borderLeft: `3px solid ${s.score === 1 ? '#22c55e' : '#ef4444'}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <Check ok={s.score === 1} />
                    <span style={{ fontSize: 13, fontWeight: 500 }}>Prompt {i + 1}: {s.prompt}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 600, color: s.score === 1 ? '#16a34a' : '#dc2626' }}>
                      {s.score} pt
                    </span>
                  </div>
                  <p style={{ fontSize: 13, fontStyle: 'italic', opacity: 0.8, marginBottom: 10, paddingLeft: 28 }}>
                    &ldquo;{s.answer || '(geen antwoord)'}&rdquo;
                  </p>
                  <div style={{ display: 'flex', gap: 16, paddingLeft: 28, fontSize: 12 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Check ok={s.hasAux} />
                      hulpwerkwoord (heb/hebt/heeft/hebben)
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Check ok={s.hasParticiple} />
                      voltooid deelwoord &ldquo;{s.expectedParticiple}&rdquo;
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Schrijf A1 — free writing ── */}
          <div style={{ padding: '24px 28px', borderBottom: '1px solid #E7E3D8' }}>
            <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.5, marginBottom: 4 }}>
              schrijf a1 — vrij schrijven ({detail.freeWriting.score} / 4 punten)
            </p>
            <p style={{ fontSize: 12, opacity: 0.55, marginBottom: 20, fontStyle: 'italic' }}>
              1 punt per zin met perfectum-patroon (heb/ben + ge...d/t), max 4. zinnen worden gesplitst op . ! ?
            </p>

            {detail.freeWriting.detectedSentences.length === 0 ? (
              <p style={{ fontSize: 13, opacity: 0.5, fontStyle: 'italic' }}>(geen tekst ingevoerd)</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {detail.freeWriting.detectedSentences.map((sentence, i) => {
                  const isMatch = detail.freeWriting.matched[i]
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', background: isMatch ? '#f0fdf4' : '#fafaf9', border: `1px solid ${isMatch ? '#86efac' : '#E7E3D8'}` }}>
                      <Check ok={isMatch} />
                      <span style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.85 }}>{sentence.trim()}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* ── Schrijf A2 — email ── */}
          <div style={{ padding: '24px 28px' }}>
            <p style={{ fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.5, marginBottom: 4 }}>
              schrijf a2 — e-mail ({detail.email.score} / 5 punten)
            </p>
            <p style={{ fontSize: 12, opacity: 0.55, marginBottom: 20, fontStyle: 'italic' }}>
              1 punt per criterium aanwezig (regex-check op trefwoorden).
            </p>

            {/* Submitted email text */}
            <div style={{ background: '#F7F5EF', border: '1px solid #E7E3D8', padding: '16px 18px', marginBottom: 16 }}>
              <p style={{ fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.45, marginBottom: 10 }}>ingediend antwoord</p>
              {detail.email.text.trim() ? (
                <p style={{ fontSize: 13, lineHeight: 1.75, whiteSpace: 'pre-wrap', color: 'var(--eq-blue)', opacity: 0.85 }}>
                  {detail.email.text}
                </p>
              ) : (
                <p style={{ fontSize: 13, fontStyle: 'italic', opacity: 0.4 }}>(geen tekst ingevoerd)</p>
              )}
            </div>

            {/* Criteria checklist */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {detail.email.criteria.map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: c.matched ? '#f0fdf4' : '#fef2f2', border: `1px solid ${c.matched ? '#86efac' : '#fca5a5'}` }}>
                  <Check ok={c.matched} />
                  <span style={{ fontSize: 13 }}>{c.label}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  )
}

function ResultView({ result, detail, onRestart }: { result: ExamResult; detail: WritingGradeDetail; onRestart: () => void }) {
  const pct = Math.round((result.totalScore / result.maxScore) * 100)
  const sections = Object.entries(result.sectionScores) as [ExamSectionId, { score: number; max: number }][]

  return (
    <div>
      <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
        resultaat (preview)
      </span>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 42, margin: '10px 0 8px', letterSpacing: '-0.02em', lineHeight: 1.0 }}>
        toets afgerond.
      </h1>
      <p style={{ fontSize: 14, opacity: 0.65, marginBottom: 40 }}>
        in de echte toets wordt dit resultaat opgeslagen en gekoppeld aan de aanmelding.
      </p>

      {/* Score card */}
      <div style={{ background: 'var(--eq-blue)', color: '#fff', padding: '32px 36px', marginBottom: 32, display: 'flex', alignItems: 'center', gap: 32 }}>
        <div>
          <div style={{ fontSize: 56, fontFamily: 'var(--font-serif)', fontWeight: 500, lineHeight: 1 }}>{result.totalScore}</div>
          <div style={{ fontSize: 14, opacity: 0.65, marginTop: 4 }}>van {result.maxScore} punten</div>
        </div>
        <div style={{ width: 1, alignSelf: 'stretch', background: 'rgba(255,255,255,0.2)' }} />
        <div>
          <div style={{ fontSize: 42, fontFamily: 'var(--font-serif)', fontWeight: 500, lineHeight: 1 }}>{pct}%</div>
          <div style={{ fontSize: 14, opacity: 0.65, marginTop: 4 }}>totaalscore</div>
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
        <div style={{ background: '#FFF3CD', border: '1px solid #FFC107', padding: '12px 18px', fontSize: 13, color: '#856404', marginBottom: 32 }}>
          ⚠️ tab-wissel gedetecteerd ({result.tabSwitches}×) — dit zou de toets markeren als verdacht.
        </div>
      )}

      {/* Grading inspector */}
      <GradingInspector detail={detail} />

      <div style={{ marginTop: 40 }}>
        <button
          onClick={onRestart}
          style={{ padding: '13px 32px', background: 'var(--eq-blue)', color: '#fff', border: 'none', fontSize: 14, fontFamily: 'var(--font-sans)', cursor: 'pointer' }}
        >
          opnieuw beginnen (preview)
        </button>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function PreviewExamPage() {
  const [phase, setPhase] = useState<Phase>({ name: 'intro' })
  const [answers, setAnswers] = useState<ExamAnswers>({})
  const tabSwitches = useRef(0)
  const [warningVisible, setWarningVisible] = useState(false)

  // ── Tab-switch detection ──────────────────────────────────────────────────
  useEffect(() => {
    if (phase.name !== 'section') return

    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabSwitches.current += 1
        if (tabSwitches.current === 1) {
          setWarningVisible(true)
        } else if (tabSwitches.current >= 2) {
          setPhase({ name: 'locked' })
          // Grade with current answers and show result after brief delay
          setTimeout(() => {
            const result = gradeExam(answers, tabSwitches.current)
            const detail = gradeWritingDetailed(answers)
            setPhase({ name: 'result', result, detail })
          }, 1200)
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase.name, answers])

  const handleAnswerChange = (id: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
  }

  const handleSubmit = () => {
    setPhase({ name: 'submitting' })
    // Simulate brief save delay, then grade locally
    setTimeout(() => {
      const result = gradeExam(answers, tabSwitches.current)
      const detail = gradeWritingDetailed(answers)
      setPhase({ name: 'result', result, detail })
    }, 800)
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

  const handleRestart = () => {
    setPhase({ name: 'intro' })
    setAnswers({})
    tabSwitches.current = 0
    setWarningVisible(false)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={{ maxWidth: 740, margin: '0 auto', padding: '0 48px 96px' }}>

      {/* Preview banner */}
      <div style={{ background: '#1a1a2e', color: '#FFC107', padding: '10px 18px', fontSize: 12, fontWeight: 600, marginBottom: 0 }}>
        ⚠️ preview mode — antwoorden worden niet opgeslagen · scores worden lokaal berekend · alleen voor intern gebruik
      </div>

      {/* Section nav — jump to any section for inspection */}
      <div style={{ borderBottom: '1px solid #E7E3D8', display: 'flex', gap: 0, marginBottom: 48, overflowX: 'auto' }}>
        {EXAM_SECTIONS.map((s, i) => {
          const isCurrent = phase.name === 'section' && phase.sectionIndex === i
          return (
            <button
              key={s.id}
              onClick={() => {
                setPhase({ name: 'section', sectionIndex: i })
                setWarningVisible(false)
                window.scrollTo(0, 0)
              }}
              style={{
                padding: '12px 16px', border: 'none', borderBottom: isCurrent ? '2px solid var(--eq-blue)' : '2px solid transparent',
                background: 'transparent', fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap',
                color: 'var(--eq-blue)', opacity: isCurrent ? 1 : 0.5, fontWeight: isCurrent ? 600 : 400,
              }}
            >
              {SECTION_LABELS[s.id]}
            </button>
          )
        })}
      </div>

      {/* Tab-switch warning banner */}
      {warningVisible && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
          background: '#C0392B', color: '#fff', padding: '14px 24px',
          fontSize: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>⚠️ je hebt de toetspagina verlaten. doe dit nog een keer en je toets wordt automatisch ingediend.</span>
          <button
            onClick={() => setWarningVisible(false)}
            style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 18, padding: '0 8px' }}
          >
            ×
          </button>
        </div>
      )}

      {phase.name === 'intro' && (
        <div style={{ paddingTop: 48 }}>
          <span style={{ fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--eq-blue)', opacity: 0.75 }}>
            intake toets
          </span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 42, margin: '10px 0 12px', letterSpacing: '-0.02em', lineHeight: 1.0 }}>
            dutch language test.
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--eq-blue)', opacity: 0.8, marginBottom: 36, maxWidth: '52ch' }}>
            deze toets bestaat uit 6 onderdelen: luisteren (A1 en A2), lezen (A1 en A2) en schrijven (A1 en A2). de toets duurt ongeveer 45 minuten.
          </p>

          <div style={{ background: '#F7F5EF', padding: '24px 28px', marginBottom: 36 }}>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>voor je begint:</p>
            <ul style={{ fontSize: 14, lineHeight: 1.8, paddingLeft: 20, color: 'var(--eq-blue)', opacity: 0.85 }}>
              <li>je kunt niet teruggaan naar een eerder onderdeel.</li>
              <li>je kunt de toets slechts één keer maken.</li>
              <li>zorg dat je de toets in één keer afmaakt.</li>
              <li>blijf op deze pagina — wisselen van tabblad wordt geregistreerd. bij twee keer wisselen wordt je toets automatisch ingediend.</li>
              <li>zet je geluid aan voor de luisteroefeningen.</li>
            </ul>
          </div>

          <button
            onClick={() => setPhase({ name: 'section', sectionIndex: 0 })}
            style={{ padding: '14px 40px', background: 'var(--eq-blue)', color: '#fff', border: 'none', fontSize: 15, fontFamily: 'var(--font-sans)', cursor: 'pointer' }}
          >
            begin de toets →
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
          <p style={{ fontSize: 15, opacity: 0.7 }}>toets wordt beoordeeld...</p>
        </div>
      )}

      {phase.name === 'locked' && (
        <div style={{ padding: '80px 0', textAlign: 'center' }}>
          <p style={{ fontSize: 15, opacity: 0.7 }}>toets wordt automatisch ingediend...</p>
        </div>
      )}

      {phase.name === 'result' && (
        <ResultView result={phase.result} detail={phase.detail} onRestart={handleRestart} />
      )}
    </div>
  )
}
