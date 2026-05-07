export type ExamSectionId =
  | 'luister_a1'
  | 'luister_a2'
  | 'lees_a1'
  | 'lees_a2'
  | 'schrijf_a1'
  | 'schrijf_a2'

// ── Question types ────────────────────────────────────────────────────────────

export interface MCQuestion {
  type: 'mc'
  id: string
  question: string
  options: { value: string; label: string }[]
}

export interface MatchQuestion {
  type: 'match'
  /** Left-side items to be matched */
  items: { id: string; label: string }[]
  /** Right-side options */
  options: { value: string; label: string }[]
}

export interface WritingSentencesQuestion {
  type: 'writing_sentences'
  instruction: string
  example: string
  prompts: {
    id: string
    prompt: string
    /** Correct past participle — used for auto-grading */
    expectedParticiple: string
  }[]
}

export interface WritingFreeQuestion {
  type: 'writing_free'
  id: string
  instruction: string
  minSentences: number
}

export interface WritingEmailQuestion {
  type: 'writing_email'
  id: string
  scenario: string
  bulletPoints: string[]
  lengthInstruction: string
  emailTemplate: { to: string; subject: string }
}

export type Question =
  | MCQuestion
  | MatchQuestion
  | WritingSentencesQuestion
  | WritingFreeQuestion
  | WritingEmailQuestion

// ── Section ───────────────────────────────────────────────────────────────────

export interface ExamSection {
  id: ExamSectionId
  title: string
  audioUrl?: string
  context?: string       // bold intro text shown before questions (listening)
  readingText?: string   // passage shown before questions (reading)
  vocabulary?: { term: string; definition: string }[]
  exerciseLabel?: string // e.g. "Oefening 1" — shown above questions
  questions: Question[]
  pointsPerQuestion: number
}

// ── Answers & results ─────────────────────────────────────────────────────────

/** Keys match question id strings or section+field combos */
export type ExamAnswers = Record<string, string>

export interface SectionScore {
  score: number
  max: number
}

export type LanguageLevel = 'A1' | 'A1-A2' | 'A2'

export interface ExamResult {
  totalScore: number
  maxScore: number
  sectionScores: Record<ExamSectionId, SectionScore>
  languageLevel: LanguageLevel
  /** Raw written answers, stored verbatim for staff review */
  writtenAnswers: {
    schrijf_a1_sentences: string[]
    schrijf_a1_free: string
    schrijf_a2_email: string
  }
  tabSwitches: number
  flagged: boolean
  completedAt: string
}
