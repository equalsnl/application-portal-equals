import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { gradeWritingDetailed } from '@/lib/exam/grading'
import { generateExamPDF } from '@/lib/exam/generate-pdf'
import { getContact } from '@/lib/hubspot/contacts'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { hubspotFetch } from '@/lib/hubspot/client'
import { uploadExamPDF } from '@/lib/hubspot/files'
import type { ExamResult } from '@/lib/exam/types'
import type { ExamAnswers } from '@/lib/exam/types'

const EXAM_PROGRAM_SLUGS = new Set(['dutch-it', 'engineering', 'childcare', 'healthcare'])

// Simple secret guard — set ADMIN_SECRET in Vercel env vars
const ADMIN_SECRET = process.env.ADMIN_SECRET

export async function POST(req: Request) {
  // ── Auth guard ───────────────────────────────────────────────────────────────
  const { searchParams } = new URL(req.url)
  const secret = searchParams.get('secret')
  if (!ADMIN_SECRET || secret !== ADMIN_SECRET) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  }

  // ── Resolve user ─────────────────────────────────────────────────────────────
  let userId: string | null = searchParams.get('userId')

  const admin = createAdminClient()

  // If no userId supplied, find the most recent exam result
  if (!userId) {
    const { data } = await admin
      .from('exam_results')
      .select('user_id')
      .order('completed_at', { ascending: false })
      .limit(1)
      .single()
    userId = data?.user_id ?? null
  }

  if (!userId) {
    return NextResponse.json({ error: 'no exam result found' }, { status: 404 })
  }

  // ── Fetch exam result ────────────────────────────────────────────────────────
  const { data: row, error } = await admin
    .from('exam_results')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error || !row) {
    return NextResponse.json({ error: 'exam result not found', detail: error }, { status: 404 })
  }

  // Reconstruct ExamResult shape from the stored row
  const result: ExamResult = {
    totalScore:    row.total_score,
    maxScore:      row.max_score,
    sectionScores: row.section_scores,
    languageLevel: row.section_scores
      ? (() => {
          const ss = row.section_scores
          const a1 = (ss.luister_a1?.score ?? 0) + (ss.lees_a1?.score ?? 0) + (ss.schrijf_a1?.score ?? 0)
          const a2 = (ss.luister_a2?.score ?? 0) + (ss.lees_a2?.score ?? 0) + (ss.schrijf_a2?.score ?? 0)
          if (a1 < 16) return 'A1'
          if (a2 < 15) return 'A1-A2'
          return 'A2'
        })()
      : 'A1',
    writtenAnswers: row.written_answers,
    tabSwitches:   row.tab_switches,
    flagged:       row.flagged,
    completedAt:   row.completed_at,
  }

  // Reconstruct answers for detailed writing grader
  const wa = row.written_answers ?? {}
  const answers: ExamAnswers = {
    s1_free:  wa.schrijf_a1_free ?? '',
    s2_email: wa.schrijf_a2_email ?? '',
  }
  // Inject individual sentence answers if stored
  if (Array.isArray(wa.schrijf_a1_sentences)) {
    const ids = ['s1_1', 's1_2', 's1_3', 's1_4']
    wa.schrijf_a1_sentences.forEach((s: string, i: number) => {
      if (ids[i]) answers[ids[i]] = s
    })
  }

  const detail = gradeWritingDetailed(answers)

  // ── HubSpot lookup ───────────────────────────────────────────────────────────
  const { data: profile } = await admin
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', userId)
    .single()

  if (!profile?.hubspot_contact_id) {
    return NextResponse.json({ error: 'no hubspot_contact_id for this user' }, { status: 404 })
  }

  const contactId = profile.hubspot_contact_id
  const [contact, deals] = await Promise.all([
    getContact(contactId).catch(() => null),
    getDealsForContact(contactId).catch(() => []),
  ])

  const deal = deals.find((d) => EXAM_PROGRAM_SLUGS.has(d.program))
  const candidateName = contact
    ? `${contact.firstName ?? ''} ${contact.lastName ?? ''}`.trim() || 'Onbekend'
    : 'Onbekend'

  // ── Generate + upload PDF ────────────────────────────────────────────────────
  const { data: { user: authUser } } = await admin.auth.admin.getUserById(userId)
  const candidateEmail = authUser?.email ?? ''

  const pdfBuffer = await generateExamPDF(candidateName, candidateEmail, result, detail)
  const datePart  = new Date(result.completedAt).toISOString().slice(0, 10)
  const namePart  = candidateName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  const fileName  = `intake-${namePart}-${datePart}.pdf`

  const pdfUrl = await uploadExamPDF(pdfBuffer, fileName)

  // ── Patch deal ───────────────────────────────────────────────────────────────
  if (deal) {
    await hubspotFetch(`/crm/v3/objects/deals/${deal.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ properties: { dutch_intake_exam_pdf: pdfUrl } }),
    })
  }

  return NextResponse.json({
    ok: true,
    userId,
    candidateName,
    pdfUrl,
    dealId: deal?.id ?? null,
  })
}
