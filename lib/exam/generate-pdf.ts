import { PDFDocument, StandardFonts, rgb, PageSizes } from 'pdf-lib'
import type { ExamResult } from './types'
import type { WritingGradeDetail } from './grading'

// ── Colours ───────────────────────────────────────────────────────────────────

const BLUE   = rgb(0.122, 0.094, 0.753) // #1F18C0
const WHITE  = rgb(1, 1, 1)
const DARK   = rgb(0.1,  0.1,  0.1)
const MUTED  = rgb(0.45, 0.45, 0.45)
const SAND   = rgb(0.969, 0.961, 0.937) // #F7F5EF
const GREEN  = rgb(0.1,  0.55, 0.25)
const RED    = rgb(0.75, 0.15, 0.15)

// ── Layout constants ──────────────────────────────────────────────────────────

const MARGIN      = 48
const LINE_HEIGHT = 14
const PAGE_BOTTOM = 60  // leave room for footer

// ── Section labels ────────────────────────────────────────────────────────────

const SECTION_LABELS: Record<string, string> = {
  luister_a1: 'Luisteren A1',
  luister_a2: 'Luisteren A2',
  lees_a1:    'Lezen A1',
  lees_a2:    'Lezen A2',
  schrijf_a1: 'Schrijven A1',
  schrijf_a2: 'Schrijven A2',
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function generateExamPDF(
  candidateName: string,
  candidateEmail: string,
  result: ExamResult,
  detail: WritingGradeDetail,
): Promise<Buffer> {
  const pdfDoc = await PDFDocument.create()
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const bold    = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const [pageW, pageH] = PageSizes.A4  // 595 × 842
  const contentW = pageW - MARGIN * 2

  // ── Page / cursor helpers ────────────────────────────────────────────────────

  let page = pdfDoc.addPage([pageW, pageH])
  let y = pageH - MARGIN

  const newPage = () => {
    // Footer on current page
    drawFooter()
    page = pdfDoc.addPage([pageW, pageH])
    y = pageH - MARGIN
  }

  const ensureSpace = (needed: number) => {
    if (y - needed < PAGE_BOTTOM) newPage()
  }

  const drawFooter = () => {
    const pageCount = pdfDoc.getPageCount()
    page.drawText(`equals.nl  ·  page ${pageCount}`, {
      x: MARGIN, y: 28, size: 8,
      font: regular, color: MUTED,
    })
    page.drawLine({
      start: { x: MARGIN, y: 42 }, end: { x: pageW - MARGIN, y: 42 },
      thickness: 0.5, color: MUTED,
    })
  }

  // ── Drawing primitives ────────────────────────────────────────────────────────

  const txt = (
    t: string,
    x: number,
    yPos: number,
    opts: { size?: number; font?: typeof regular; color?: ReturnType<typeof rgb>; maxWidth?: number } = {},
  ) => {
    const str = t ?? ''
    page.drawText(str.length > 500 ? str.slice(0, 497) + '...' : str, {
      x, y: yPos,
      size:  opts.size  ?? 10,
      font:  opts.font  ?? regular,
      color: opts.color ?? DARK,
      maxWidth: opts.maxWidth,
      lineHeight: LINE_HEIGHT,
    })
  }

  const rect = (x: number, yPos: number, w: number, h: number, color: ReturnType<typeof rgb>) =>
    page.drawRectangle({ x, y: yPos - h, width: w, height: h, color })

  const hline = (yPos: number) =>
    page.drawLine({
      start: { x: MARGIN, y: yPos }, end: { x: pageW - MARGIN, y: yPos },
      thickness: 0.5, color: MUTED,
    })

  const gap = (n: number) => { y -= n }

  // ── Header bar ────────────────────────────────────────────────────────────────

  rect(MARGIN, y + 4, contentW, 62, BLUE)
  txt('EQUALS — DUTCH LANGUAGE INTAKE EXAM', MARGIN + 14, y - 4, { size: 9, font: bold, color: WHITE })
  const dateStr = new Date(result.completedAt).toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' })
  txt(dateStr, pageW - MARGIN - 70, y - 4, { size: 9, color: WHITE })
  txt(candidateName, MARGIN + 14, y - 20, { size: 13, font: bold, color: WHITE })
  txt(candidateEmail, MARGIN + 14, y - 34, { size: 8, color: rgb(0.8, 0.8, 1) })
  if (result.flagged) {
    txt('! tab switch detected', MARGIN + 14, y - 46, { size: 8, color: rgb(1, 0.9, 0.3) })
  }
  gap(74)

  // ── Level + scores ────────────────────────────────────────────────────────────

  const a1Score = result.sectionScores.luister_a1.score + result.sectionScores.lees_a1.score + result.sectionScores.schrijf_a1.score
  const a2Score = result.sectionScores.luister_a2.score + result.sectionScores.lees_a2.score + result.sectionScores.schrijf_a2.score
  const pct     = Math.round((result.totalScore / result.maxScore) * 100)

  const boxW = (contentW - 12) / 4

  const scoreBoxes = [
    { label: 'LANGUAGE LEVEL', value: result.languageLevel,          bg: BLUE,  fg: WHITE },
    { label: 'A1 SCORE',       value: `${a1Score}/26`,               bg: SAND,  fg: DARK  },
    { label: 'A2 SCORE',       value: `${a2Score}/24`,               bg: SAND,  fg: DARK  },
    { label: 'TOTAL SCORE',    value: `${result.totalScore}/50 (${pct}%)`, bg: SAND, fg: DARK },
  ]

  scoreBoxes.forEach(({ label, value, bg, fg }, i) => {
    const x = MARGIN + i * (boxW + 4)
    rect(x, y + 4, boxW, 52, bg)
    txt(label, x + 8, y - 6,  { size: 7, font: bold, color: fg })
    txt(value, x + 8, y - 24, { size: i === 0 ? 18 : 14, font: bold, color: fg })
  })
  gap(64)

  // ── Section breakdown ─────────────────────────────────────────────────────────

  hline(y + 2)
  gap(14)
  txt('SECTION BREAKDOWN', MARGIN, y, { size: 8, font: bold, color: MUTED })
  gap(14)

  const sections = Object.entries(result.sectionScores) as [string, { score: number; max: number }][]
  const rowH = 18

  sections.forEach(([id, { score, max }], i) => {
    const isA2start = id === 'luister_a2'
    if (isA2start) { gap(4) }

    const rowBg = i % 2 === 0 ? SAND : WHITE
    rect(MARGIN, y + 4, contentW, rowH, rowBg)

    const barMax = contentW * 0.45
    const barFill = max > 0 ? (score / max) * barMax : 0

    txt(SECTION_LABELS[id] ?? id, MARGIN + 8, y - 4, { size: 9 })
    rect(MARGIN + 160, y - 2, barFill, 8, BLUE)
    page.drawRectangle({ x: MARGIN + 160 + barFill, y: y - 6, width: barMax - barFill, height: 8, color: rgb(0.88, 0.88, 0.88) })
    txt(`${score} / ${max}`, MARGIN + 160 + barMax + 10, y - 4, { size: 9, font: bold })

    gap(rowH)
  })

  // A1 / A2 subtotals
  gap(4)
  txt(`A1 subtotal: ${a1Score}/26   A2 subtotal: ${a2Score}/24   Total: ${result.totalScore}/50`, MARGIN, y, { size: 8, color: MUTED })
  gap(20)

  // ── Written answers ───────────────────────────────────────────────────────────

  hline(y + 2)
  gap(14)
  txt('WRITTEN ANSWERS', MARGIN, y, { size: 8, font: bold, color: MUTED })
  gap(18)

  // Sentences
  ensureSpace(20)
  txt('Schrijven A1 — Sentence construction', MARGIN, y, { size: 10, font: bold })
  gap(16)

  detail.sentences.forEach((s, i) => {
    ensureSpace(40)
    const mark = s.score === 1 ? '[OK]' : '[NO]'
    const markColor = s.score === 1 ? GREEN : RED
    txt(`${i + 1}. ${s.prompt}`, MARGIN, y, { size: 8, color: MUTED })
    gap(12)
    txt(mark, MARGIN, y, { size: 9, font: bold, color: markColor })
    txt(s.answer || '(no answer)', MARGIN + 36, y, { size: 9, maxWidth: contentW - 60 })
    if (!s.hasSubject)              { gap(12); txt(`  [x] missing subject (ik)`,                              MARGIN + 36, y, { size: 8, color: RED }) }
    if (!s.hasAux)                  { gap(12); txt(`  [x] missing auxiliary verb (heb/heeft/hebben)`,         MARGIN + 36, y, { size: 8, color: RED }) }
    if (!s.hasParticiple)           { gap(12); txt(`  [x] missing past participle (${s.expectedParticiple})`, MARGIN + 36, y, { size: 8, color: RED }) }
    if (s.missingKeywords.length > 0) { gap(12); txt(`  [x] missing required words: ${s.missingKeywords.join(', ')}`, MARGIN + 36, y, { size: 8, color: RED }) }
    gap(18)
  })

  // Free writing
  ensureSpace(20)
  txt('Schrijven A1 — Free writing', MARGIN, y, { size: 10, font: bold })
  gap(14)

  if (detail.freeWriting.detectedSentences.length === 0) {
    txt('(no answer)', MARGIN, y, { size: 9, color: MUTED })
    gap(14)
  } else {
    detail.freeWriting.detectedSentences.forEach((s, i) => {
      ensureSpace(24)
      const matched = detail.freeWriting.matched[i]
      txt(matched ? '[+1]' : '[ 0]', MARGIN, y, { size: 9, font: bold, color: matched ? GREEN : MUTED })
      txt(s.trim() || '(empty)', MARGIN + 36, y, { size: 9, maxWidth: contentW - 60 })
      gap(14)
    })
    txt(`Score: ${detail.freeWriting.score}/4`, MARGIN, y, { size: 8, font: bold, color: MUTED })
    gap(18)
  }

  // Email
  ensureSpace(20)
  txt('Schrijven A2 — Email', MARGIN, y, { size: 10, font: bold })
  gap(14)

  // Raw email text
  if (detail.email.text.trim()) {
    ensureSpace(16)
    txt('Submitted answer:', MARGIN, y, { size: 8, font: bold, color: MUTED })
    gap(12)

    // Split email into lines and draw each
    const emailLines = detail.email.text.split('\n').filter(l => l.trim())
    emailLines.forEach(line => {
      ensureSpace(14)
      txt(line, MARGIN + 8, y, { size: 9, maxWidth: contentW - 16 })
      gap(13)
    })
    gap(8)
  }

  // Criteria
  ensureSpace(16)
  txt('Grading criteria:', MARGIN, y, { size: 8, font: bold, color: MUTED })
  gap(12)

  detail.email.criteria.forEach(c => {
    ensureSpace(14)
    const ok = c.matched
    txt(ok ? '[v]' : '[x]', MARGIN, y, { size: 9, font: bold, color: ok ? GREEN : RED })
    txt(c.label, MARGIN + 36, y, { size: 9, color: ok ? DARK : MUTED })
    gap(14)
  })

  gap(4)
  txt(`Score: ${detail.email.score}/5`, MARGIN, y, { size: 8, font: bold, color: MUTED })
  gap(20)

  // Footer on last page
  drawFooter()

  const pdfBytes = await pdfDoc.save()
  return Buffer.from(pdfBytes)
}
