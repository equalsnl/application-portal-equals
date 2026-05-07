import type { ExamAnswers, ExamResult, ExamSectionId, LanguageLevel, SectionScore } from './types'
import { ANSWER_KEYS, MAX_SCORES, TOTAL_MAX_SCORE } from './questions'

// ── Detailed breakdown types (used by preview grading inspector) ──────────────

export interface SentenceDetail {
  prompt: string
  answer: string
  hasSubject: boolean
  hasAux: boolean
  hasParticiple: boolean
  missingKeywords: string[]   // content words from the prompt that are absent
  expectedParticiple: string
  score: 0 | 1
}

export interface FreeWritingDetail {
  detectedSentences: string[]
  matched: boolean[]
  score: number
}

export interface EmailCriterion {
  label: string
  matched: boolean
}

export interface EmailDetail {
  text: string
  criteria: EmailCriterion[]
  score: number
}

export interface WritingGradeDetail {
  sentences: SentenceDetail[]
  freeWriting: FreeWritingDetail
  email: EmailDetail
}

// ── Multiple choice + matching ────────────────────────────────────────────────

function gradeObjective(
  answers: ExamAnswers,
  questionIds: string[],
): number {
  return questionIds.reduce((score, id) => {
    const correct = ANSWER_KEYS[id]
    const given = answers[id]
    return score + (given && given.toUpperCase() === correct.toUpperCase() ? 1 : 0)
  }, 0)
}

// ── Schrijf A1 — sentence construction (4 pts) ────────────────────────────────
// Award 1 pt per sentence whose gist matches the expected answer.
// Spelling mistakes are tolerated via Levenshtein distance.
//
// Expected answers:
//   s1_1 → "ik heb de hele dag gewerkt"
//   s1_2 → "ik heb Nederlands geleerd"
//   s1_3 → "ik heb een afspraak gemaakt met de buurvrouw"
//   s1_4 → "ik heb op het strand gewandeld met de hond"

const PERFECTUM_AUX = /\b(heb|hebt|heeft|hebben)\b/i

// Key content words that must be present (fuzzy-matched, spelling errors tolerated)
const REQUIRED_KEYWORDS: Record<string, string[]> = {
  s1_1: ['dag'],
  s1_2: ['nederlands'],
  s1_3: ['afspraak', 'buurvrouw'],
  s1_4: ['strand', 'hond'],
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  )
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    }
  }
  return dp[m][n]
}

// Returns true if any token in `text` is within edit-distance tolerance of `word`
function fuzzyContains(text: string, word: string): boolean {
  const maxDist = word.length <= 4 ? 0 : word.length <= 7 ? 1 : 2
  return text.split(/\s+/).some((token) => levenshtein(token, word) <= maxDist)
}

function gradeSentences(answers: ExamAnswers): { score: number; sentences: string[] } {
  const ids = ['s1_1', 's1_2', 's1_3', 's1_4']
  const expectedParticiples: Record<string, string> = {
    s1_1: 'gewerkt',
    s1_2: 'geleerd',
    s1_3: 'gemaakt',
    s1_4: 'gewandeld',
  }

  let score = 0
  const sentences: string[] = []

  for (const id of ids) {
    const answer = (answers[id] ?? '').toLowerCase().trim()
    sentences.push(answers[id] ?? '')
    const hasSubject      = /\bik\b/i.test(answer)
    const hasAux          = PERFECTUM_AUX.test(answer)
    const hasParticiple   = answer.includes(expectedParticiples[id])
    const missingKeywords = (REQUIRED_KEYWORDS[id] ?? []).filter(
      (w) => !fuzzyContains(answer, w),
    )
    if (hasSubject && hasAux && hasParticiple && missingKeywords.length === 0) score++
  }

  return { score, sentences }
}

// ── Schrijf A1 — free writing (4 pts) ─────────────────────────────────────────
// Award 1 pt per sentence that contains a perfectum pattern (heb/ben + ge...d/t ending).
// Max 4 pts.

const PERFECTUM_PATTERN = /\b(heb|hebt|heeft|hebben|ben|bent|is|zijn)\b.{1,60}\bge\w+(d|t)\b/i

function gradeFreeWriting(text: string): number {
  if (!text?.trim()) return 0
  // Split on sentence-ending punctuation
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 3)
  let score = 0
  for (const sentence of sentences) {
    if (PERFECTUM_PATTERN.test(sentence)) score++
    if (score >= 4) break
  }
  return score
}

// ── Schrijf A2 — email (5 pts) ────────────────────────────────────────────────
// Checklist-based. Each criterion = 1 pt.
// Using functions so compound checks (e.g. "ik" + rescheduling word) are possible
// without matching instruction text that the candidate might have copy-pasted.

const RESCHEDULE_RE = /\b(verzetten|verplaatsen|uitstellen|andere\s+dag|andere\s+tijd|niet\s+komen|niet\s+kan|kan\s+niet)\b/i

const EMAIL_CRITERIA: Array<{ test: (t: string) => boolean }> = [
  // 1. Has a greeting
  { test: (t) => /\b(beste|hallo|dag|geachte)\b/i.test(t) },
  // 2. Mentions rescheduling in first person (requires "ik" so instruction copy-paste doesn't score)
  { test: (t) => /\bik\b/i.test(t) && RESCHEDULE_RE.test(t) },
  // 3. Gives a reason
  { test: (t) => /\b(want|omdat|helaas|spijt|sorry|maar|niet\s+mogelijk)\b/i.test(t) },
  // 4. Proposes an actual day, date, or time — "nieuwe datum" removed (appears in instructions)
  { test: (t) => /\b(maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|\d{1,2}\s*(januari|februari|maart|april|mei|juni|juli|augustus|september|oktober|november|december)|\d{1,2}[\/\-]\d{1,2}|volgende\s+week|uur)\b/i.test(t) },
  // 5. Has a closing
  { test: (t) => /\b(groet|vriendelijk|bedankt|dank|tot\s+ziens|met\s+vriendelijke)\b/i.test(t) },
]

function gradeEmail(text: string): number {
  if (!text?.trim()) return 0
  return EMAIL_CRITERIA.reduce((score, { test }) => score + (test(text) ? 1 : 0), 0)
}

// ── Detailed writing breakdown (preview only) ─────────────────────────────────

const SENTENCE_PROMPTS: Record<string, string> = {
  s1_1: 'werken — gisteren',
  s1_2: 'leren — vorige week',
  s1_3: 'maken — afgelopen weekend',
  s1_4: 'wandelen — gisteren',
}

const EXPECTED_PARTICIPLES: Record<string, string> = {
  s1_1: 'gewerkt',
  s1_2: 'geleerd',
  s1_3: 'gemaakt',
  s1_4: 'gewandeld',
}

const EMAIL_CRITERION_LABELS = [
  'Aanhef aanwezig (beste / hallo / dag / geachte)',
  'Afspraak verzetten / niet kunnen komen',
  'Reden gegeven (want / omdat / helaas / sorry)',
  'Nieuwe datum of tijd voorgesteld',
  'Afsluiting aanwezig (groet / vriendelijk / bedankt)',
]

export function gradeWritingDetailed(answers: ExamAnswers): WritingGradeDetail {
  // Sentences
  const sentences: SentenceDetail[] = ['s1_1', 's1_2', 's1_3', 's1_4'].map((id) => {
    const answer        = (answers[id] ?? '').trim()
    const lower         = answer.toLowerCase()
    const hasSubject    = /\bik\b/i.test(answer)
    const hasAux        = PERFECTUM_AUX.test(answer)
    const hasParticiple = lower.includes(EXPECTED_PARTICIPLES[id])
    const missingKeywords = (REQUIRED_KEYWORDS[id] ?? []).filter(
      (w) => !fuzzyContains(lower, w),
    )
    return {
      prompt: SENTENCE_PROMPTS[id],
      answer: answers[id] ?? '',
      hasSubject,
      hasAux,
      hasParticiple,
      missingKeywords,
      expectedParticiple: EXPECTED_PARTICIPLES[id],
      score: (hasSubject && hasAux && hasParticiple && missingKeywords.length === 0 ? 1 : 0) as 0 | 1,
    }
  })

  // Free writing
  const freeText = answers['s1_free'] ?? ''
  const detectedSentences = freeText.split(/[.!?]+/).filter((s) => s.trim().length > 3)
  const matched = detectedSentences.map((s) => PERFECTUM_PATTERN.test(s))
  const freeScore = Math.min(matched.filter(Boolean).length, 4)

  // Email
  const emailText = answers['s2_email'] ?? ''
  const criteria: EmailCriterion[] = EMAIL_CRITERIA.map((c, i) => ({
    label: EMAIL_CRITERION_LABELS[i],
    matched: c.test(emailText),
  }))
  const emailScore = criteria.filter((c) => c.matched).length

  return {
    sentences,
    freeWriting: { detectedSentences, matched, score: freeScore },
    email: { text: emailText, criteria, score: emailScore },
  }
}

// ── Language level ────────────────────────────────────────────────────────────
// A1  — a1Score < 16/26 (below 60%), regardless of A2
// A1-A2 — a1Score ≥ 16 but a2Score < 15/24 (A2 below 60%)
// A2  — a1Score ≥ 16 AND a2Score ≥ 15

export function getLanguageLevel(a1Score: number, a2Score: number): LanguageLevel {
  if (a1Score < 16) return 'A1'
  if (a2Score < 15) return 'A1-A2'
  return 'A2'
}

// ── Main grading function ─────────────────────────────────────────────────────

export function gradeExam(
  answers: ExamAnswers,
  tabSwitches: number,
): ExamResult {
  // Luister A1
  const luister_a1_score = gradeObjective(answers, ['la1_1', 'la1_2', 'la1_3', 'la1_4', 'la1_5', 'la1_6'])

  // Luister A2
  const luister_a2_score = gradeObjective(answers, ['la2_1', 'la2_2', 'la2_3', 'la2_4', 'la2_5', 'la2_6'])

  // Lees A1 — oefening 1 (MC) + oefening 2 (matching)
  const lees_a1_mc = gradeObjective(answers, ['la1_q1', 'la1_q2', 'la1_q3', 'la1_q4', 'la1_q5', 'la1_q6'])
  const lees_a1_match = gradeObjective(answers, ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'])
  const lees_a1_score = lees_a1_mc + lees_a1_match

  // Lees A2 — oefening 1 (MC) + oefening 2 (matching)
  const lees_a2_mc = gradeObjective(answers, ['la2_q1', 'la2_q2', 'la2_q3', 'la2_q4', 'la2_q5'])
  const lees_a2_match = gradeObjective(answers, ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'])
  const lees_a2_score = lees_a2_mc + lees_a2_match

  // Schrijf A1
  const { score: sentences_score, sentences } = gradeSentences(answers)
  const free_score = gradeFreeWriting(answers['s1_free'] ?? '')
  const schrijf_a1_score = sentences_score + free_score

  // Schrijf A2
  const schrijf_a2_score = gradeEmail(answers['s2_email'] ?? '')

  const sectionScores: Record<ExamSectionId, SectionScore> = {
    luister_a1: { score: luister_a1_score, max: MAX_SCORES.luister_a1 },
    luister_a2: { score: luister_a2_score, max: MAX_SCORES.luister_a2 },
    lees_a1:    { score: lees_a1_score,    max: MAX_SCORES.lees_a1 },
    lees_a2:    { score: lees_a2_score,    max: MAX_SCORES.lees_a2 },
    schrijf_a1: { score: schrijf_a1_score, max: MAX_SCORES.schrijf_a1 },
    schrijf_a2: { score: schrijf_a2_score, max: MAX_SCORES.schrijf_a2 },
  }

  const totalScore = Object.values(sectionScores).reduce((sum, s) => sum + s.score, 0)

  const a1Score = luister_a1_score + lees_a1_score + schrijf_a1_score
  const a2Score = luister_a2_score + lees_a2_score + schrijf_a2_score

  return {
    totalScore,
    maxScore: TOTAL_MAX_SCORE,
    sectionScores,
    languageLevel: getLanguageLevel(a1Score, a2Score),
    writtenAnswers: {
      schrijf_a1_sentences: sentences,
      schrijf_a1_free: answers['s1_free'] ?? '',
      schrijf_a2_email: answers['s2_email'] ?? '',
    },
    tabSwitches,
    flagged: tabSwitches >= 2,
    completedAt: new Date().toISOString(),
  }
}
