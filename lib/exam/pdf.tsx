// Server-side PDF generation for the Dutch intake exam results.
// Rendered via @react-pdf/renderer in the submit API route — never imported client-side.

import React from 'react'
import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer'
import type { ExamResult, ExamSectionId } from './types'
import type { WritingGradeDetail } from './grading'

// ── Constants ─────────────────────────────────────────────────────────────────

const BLUE  = '#1F18C0'
const MUTED = '#666666'
const LIGHT = '#F7F5EF'
const BORDER = '#E7E3D8'
const GREEN = '#16A34A'
const RED   = '#DC2626'

const SECTION_LABELS: Record<ExamSectionId, string> = {
  luister_a1: 'Luister A1',
  luister_a2: 'Luister A2',
  lees_a1:    'Lees A1',
  lees_a2:    'Lees A2',
  schrijf_a1: 'Schrijf A1',
  schrijf_a2: 'Schrijf A2',
}

const A1_SECTIONS: ExamSectionId[] = ['luister_a1', 'lees_a1', 'schrijf_a1']
const A2_SECTIONS: ExamSectionId[] = ['luister_a2', 'lees_a2', 'schrijf_a2']

// ── Styles ────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#1a1a1a',
    paddingTop: 40,
    paddingBottom: 48,
    paddingHorizontal: 48,
    lineHeight: 1.5,
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: `1pt solid ${BORDER}`,
    paddingBottom: 12,
    marginBottom: 20,
  },
  orgName: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: BLUE,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  docTitle: {
    fontSize: 8,
    color: MUTED,
    marginTop: 2,
  },
  headerRight: {
    fontSize: 8,
    color: MUTED,
    textAlign: 'right',
  },

  // Candidate
  candidateRow: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 20,
  },
  candidateField: {
    flex: 1,
    backgroundColor: LIGHT,
    padding: '8pt 10pt',
  },
  fieldLabel: {
    fontSize: 7,
    color: MUTED,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  fieldValue: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: BLUE,
  },

  // Score summary
  scoreRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  scoreBox: {
    flex: 1,
    backgroundColor: BLUE,
    padding: '12pt 14pt',
  },
  scoreBoxLabel: {
    fontSize: 7,
    color: 'rgba(255,255,255,0.65)',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  scoreBoxValue: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
    lineHeight: 1,
  },
  scoreBoxSub: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },
  scoreBoxLight: {
    flex: 1,
    backgroundColor: LIGHT,
    padding: '12pt 14pt',
    border: `1pt solid ${BORDER}`,
  },
  scoreBoxLightLabel: {
    fontSize: 7,
    color: MUTED,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  scoreBoxLightValue: {
    fontSize: 22,
    fontFamily: 'Helvetica-Bold',
    color: BLUE,
    lineHeight: 1,
  },
  scoreBoxLightSub: {
    fontSize: 8,
    color: MUTED,
    marginTop: 2,
  },

  // Section table
  sectionHeader: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: MUTED,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: `1pt solid ${BORDER}`,
    paddingVertical: 5,
    alignItems: 'center',
  },
  tableRowSubtotal: {
    flexDirection: 'row',
    borderBottom: `1pt solid ${BLUE}`,
    paddingVertical: 5,
    alignItems: 'center',
    backgroundColor: LIGHT,
  },
  tableLabel: {
    flex: 1,
    fontSize: 9,
    color: '#1a1a1a',
  },
  tableLabelBold: {
    flex: 1,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: BLUE,
  },
  tableScore: {
    width: 60,
    fontSize: 9,
    textAlign: 'right',
    color: '#1a1a1a',
  },
  tableScoreBold: {
    width: 60,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'right',
    color: BLUE,
  },
  tablePct: {
    width: 44,
    fontSize: 9,
    textAlign: 'right',
    color: MUTED,
  },
  tablePctBold: {
    width: 44,
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    textAlign: 'right',
    color: BLUE,
  },

  // Written answers
  sectionDivider: {
    marginTop: 20,
    marginBottom: 12,
    borderBottom: `1.5pt solid ${BLUE}`,
    paddingBottom: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  sectionDividerTitle: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
    color: BLUE,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionDividerScore: {
    fontSize: 8,
    color: MUTED,
  },
  sentenceBlock: {
    marginBottom: 10,
    borderLeft: `2pt solid ${BORDER}`,
    paddingLeft: 10,
  },
  sentencePrompt: {
    fontSize: 8,
    color: MUTED,
    marginBottom: 2,
  },
  sentenceAnswer: {
    fontSize: 9,
    color: '#1a1a1a',
    fontStyle: 'italic',
    marginBottom: 3,
  },
  sentenceResult: {
    fontSize: 8,
    flexDirection: 'row',
    gap: 12,
  },
  passLabel: { fontSize: 8, color: GREEN },
  failLabel: { fontSize: 8, color: RED },
  mutedLabel: { fontSize: 8, color: MUTED },
  textBlock: {
    backgroundColor: LIGHT,
    padding: '10pt 12pt',
    marginBottom: 4,
    fontSize: 9,
    lineHeight: 1.6,
    color: '#1a1a1a',
  },
  flagBanner: {
    backgroundColor: '#FFF3CD',
    border: `1pt solid #FFC107`,
    padding: '8pt 10pt',
    marginBottom: 16,
    fontSize: 8,
    color: '#856404',
  },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 48,
    right: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTop: `1pt solid ${BORDER}`,
    paddingTop: 6,
  },
  footerText: {
    fontSize: 7,
    color: MUTED,
  },
})

// ── Helpers ───────────────────────────────────────────────────────────────────

function pct(score: number, max: number): string {
  if (max === 0) return '—'
  return `${Math.round((score / max) * 100)}%`
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('nl-NL', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  })
}

// ── Component ─────────────────────────────────────────────────────────────────

interface Props {
  candidateName: string
  result: ExamResult
  detail: WritingGradeDetail
}

export function ExamResultPDF({ candidateName, result, detail }: Props) {
  const a1Score = A1_SECTIONS.reduce((sum, id) => sum + result.sectionScores[id].score, 0)
  const a2Score = A2_SECTIONS.reduce((sum, id) => sum + result.sectionScores[id].score, 0)
  const a1Max   = A1_SECTIONS.reduce((sum, id) => sum + result.sectionScores[id].max, 0)
  const a2Max   = A2_SECTIONS.reduce((sum, id) => sum + result.sectionScores[id].max, 0)

  return (
    <Document>
      <Page size="A4" style={s.page}>

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <View style={s.header}>
          <View>
            <Text style={s.orgName}>Equals</Text>
            <Text style={s.docTitle}>Dutch Language Intake Exam — Results</Text>
          </View>
          <View style={s.headerRight}>
            <Text>Datum: {formatDate(result.completedAt)}</Text>
            {result.flagged && (
              <Text style={{ color: '#856404', marginTop: 2 }}>
                Tab-wissels: {result.tabSwitches}x (verdacht)
              </Text>
            )}
          </View>
        </View>

        {/* ── Flag banner ─────────────────────────────────────────────────── */}
        {result.flagged && (
          <View style={s.flagBanner}>
            <Text>
              Let op: kandidaat heeft {result.tabSwitches}x van tabblad gewisseld tijdens de toets.
              De toets is automatisch ingediend en gemarkeerd als verdacht.
            </Text>
          </View>
        )}

        {/* ── Candidate ───────────────────────────────────────────────────── */}
        <View style={s.candidateRow}>
          <View style={s.candidateField}>
            <Text style={s.fieldLabel}>Kandidaat</Text>
            <Text style={s.fieldValue}>{candidateName}</Text>
          </View>
          <View style={s.candidateField}>
            <Text style={s.fieldLabel}>Afnamedatum</Text>
            <Text style={s.fieldValue}>{formatDate(result.completedAt)}</Text>
          </View>
        </View>

        {/* ── Score summary ────────────────────────────────────────────────── */}
        <View style={s.scoreRow}>
          <View style={s.scoreBoxLight}>
            <Text style={s.scoreBoxLightLabel}>A1 Score</Text>
            <Text style={s.scoreBoxLightValue}>{a1Score}</Text>
            <Text style={s.scoreBoxLightSub}>van {a1Max} ({pct(a1Score, a1Max)})</Text>
          </View>
          <View style={s.scoreBoxLight}>
            <Text style={s.scoreBoxLightLabel}>A2 Score</Text>
            <Text style={s.scoreBoxLightValue}>{a2Score}</Text>
            <Text style={s.scoreBoxLightSub}>van {a2Max} ({pct(a2Score, a2Max)})</Text>
          </View>
          <View style={s.scoreBox}>
            <Text style={s.scoreBoxLabel}>Totaalscore</Text>
            <Text style={s.scoreBoxValue}>{result.totalScore}</Text>
            <Text style={s.scoreBoxSub}>van {result.maxScore} ({pct(result.totalScore, result.maxScore)})</Text>
          </View>
        </View>

        {/* ── Section breakdown ────────────────────────────────────────────── */}
        <Text style={s.sectionHeader}>Uitsplitsing per onderdeel</Text>

        {/* A1 rows */}
        {A1_SECTIONS.map((id) => {
          const { score, max } = result.sectionScores[id]
          return (
            <View key={id} style={s.tableRow}>
              <Text style={s.tableLabel}>{SECTION_LABELS[id]}</Text>
              <Text style={s.tableScore}>{score} / {max}</Text>
              <Text style={s.tablePct}>{pct(score, max)}</Text>
            </View>
          )
        })}
        <View style={s.tableRowSubtotal}>
          <Text style={s.tableLabelBold}>A1 Totaal</Text>
          <Text style={s.tableScoreBold}>{a1Score} / {a1Max}</Text>
          <Text style={s.tablePctBold}>{pct(a1Score, a1Max)}</Text>
        </View>

        {/* A2 rows */}
        {A2_SECTIONS.map((id) => {
          const { score, max } = result.sectionScores[id]
          return (
            <View key={id} style={s.tableRow}>
              <Text style={s.tableLabel}>{SECTION_LABELS[id]}</Text>
              <Text style={s.tableScore}>{score} / {max}</Text>
              <Text style={s.tablePct}>{pct(score, max)}</Text>
            </View>
          )
        })}
        <View style={s.tableRowSubtotal}>
          <Text style={s.tableLabelBold}>A2 Totaal</Text>
          <Text style={s.tableScoreBold}>{a2Score} / {a2Max}</Text>
          <Text style={s.tablePctBold}>{pct(a2Score, a2Max)}</Text>
        </View>

        {/* ── Written answers ─────────────────────────────────────────────── */}
        <View style={s.sectionDivider}>
          <Text style={s.sectionDividerTitle}>Schrijf A1 — Zinnen</Text>
          <Text style={s.sectionDividerScore}>
            {detail.sentences.filter((s) => s.score === 1).length} / 4 punten
          </Text>
        </View>

        {detail.sentences.map((item, i) => (
          <View key={i} style={s.sentenceBlock}>
            <Text style={s.sentencePrompt}>Prompt {i + 1}: {item.prompt}</Text>
            <Text style={s.sentenceAnswer}>
              {item.answer.trim() ? `"${item.answer.trim()}"` : '(geen antwoord)'}
            </Text>
            <View style={s.sentenceResult}>
              <Text style={item.hasAux ? s.passLabel : s.failLabel}>
                {item.hasAux ? '[OK]' : '[GEEN]'} hulpwerkwoord
              </Text>
              <Text style={item.hasParticiple ? s.passLabel : s.failLabel}>
                {item.hasParticiple ? '[OK]' : '[GEEN]'} &quot;{item.expectedParticiple}&quot;
              </Text>
              <Text style={item.score === 1 ? s.passLabel : s.failLabel}>
                {item.score === 1 ? '1 punt' : '0 punten'}
              </Text>
            </View>
          </View>
        ))}

        <View style={s.sectionDivider}>
          <Text style={s.sectionDividerTitle}>Schrijf A1 — Vrij schrijven</Text>
          <Text style={s.sectionDividerScore}>{detail.freeWriting.score} / 4 punten</Text>
        </View>

        <View style={s.textBlock}>
          <Text>
            {detail.freeWriting.detectedSentences.length > 0
              ? detail.freeWriting.detectedSentences.map((sentence, i) => {
                const matched = detail.freeWriting.matched[i]
                return `${sentence.trim()}${matched ? ' [+1]' : ''}. `
              }).join('')
              : '(geen tekst ingevoerd)'}
          </Text>
        </View>
        <Text style={s.mutedLabel}>
          Perfectum-zinnen herkend: {detail.freeWriting.matched.filter(Boolean).length} (max 4 punten)
        </Text>

        <View style={s.sectionDivider}>
          <Text style={s.sectionDividerTitle}>Schrijf A2 — E-mail</Text>
          <Text style={s.sectionDividerScore}>{detail.email.score} / 5 punten</Text>
        </View>

        <View style={s.textBlock}>
          <Text>{detail.email.text.trim() || '(geen tekst ingevoerd)'}</Text>
        </View>

        {/* Email criteria */}
        {detail.email.criteria.map((c, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 6, marginBottom: 2 }}>
            <Text style={c.matched ? s.passLabel : s.failLabel}>
              {c.matched ? '[OK]' : '[  ]'}
            </Text>
            <Text style={s.mutedLabel}>{c.label}</Text>
          </View>
        ))}

        {/* ── Footer ─────────────────────────────────────────────────────── */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>Equals — Dutch Language Intake Exam</Text>
          <Text style={s.footerText} render={({ pageNumber, totalPages }) =>
            `Pagina ${pageNumber} van ${totalPages}`
          } />
        </View>

      </Page>
    </Document>
  )
}
