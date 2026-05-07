import { NextResponse } from 'next/server'
import React from 'react'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { gradeExam, gradeWritingDetailed } from '@/lib/exam/grading'
import { getContact } from '@/lib/hubspot/contacts'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { hubspotFetch } from '@/lib/hubspot/client'
import { uploadExamPDF } from '@/lib/hubspot/files'
import type { ExamAnswers } from '@/lib/exam/types'
// NOTE: @react-pdf/renderer and ExamResultPDF are loaded dynamically inside the
// HubSpot sync block so that a module-load failure in serverless is non-fatal.

// Programs that use the language intake exam
const EXAM_PROGRAM_SLUGS = new Set(['dutch-it', 'engineering', 'childcare'])

interface SubmitBody {
  answers: ExamAnswers
  tabSwitches: number
}

export async function POST(req: Request) {
  // ── Auth ────────────────────────────────────────────────────────────────────
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'unauthorised' }, { status: 401 })
  }

  // ── Parse body ──────────────────────────────────────────────────────────────
  let body: SubmitBody
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'invalid body' }, { status: 400 })
  }

  const { answers, tabSwitches } = body

  // ── No retakes ──────────────────────────────────────────────────────────────
  const admin = createAdminClient()
  const { data: existing } = await admin
    .from('exam_results')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (existing) {
    return NextResponse.json({ error: 'already_submitted' }, { status: 409 })
  }

  // ── Grade ───────────────────────────────────────────────────────────────────
  const result = gradeExam(answers, tabSwitches ?? 0)
  const detail = gradeWritingDetailed(answers)

  // A1 = Luister A1 + Lees A1 + Schrijf A1 (max 26)
  const a1Score = result.sectionScores.luister_a1.score
    + result.sectionScores.lees_a1.score
    + result.sectionScores.schrijf_a1.score

  // A2 = Luister A2 + Lees A2 + Schrijf A2 (max 24)
  const a2Score = result.sectionScores.luister_a2.score
    + result.sectionScores.lees_a2.score
    + result.sectionScores.schrijf_a2.score

  // ── Store in Supabase ───────────────────────────────────────────────────────
  const { error: insertError } = await admin.from('exam_results').insert({
    user_id:       user.id,
    completed_at:  result.completedAt,
    total_score:   result.totalScore,
    max_score:     result.maxScore,
    section_scores: result.sectionScores,
    written_answers: result.writtenAnswers,
    tab_switches:  result.tabSwitches,
    flagged:       result.flagged,
  })

  if (insertError) {
    console.error('exam insert error', insertError)
    return NextResponse.json({ error: 'db_error' }, { status: 500 })
  }

  // ── HubSpot: update deal scores + generate PDF ──────────────────────────────
  // Non-fatal — result is already safe in Supabase.
  // Scores and PDF are patched separately so a PDF failure never blocks the scores.
  try {
    const { data: profile } = await admin
      .from('profiles')
      .select('hubspot_contact_id')
      .eq('id', user.id)
      .single()

    if (profile?.hubspot_contact_id) {
      const contactId = profile.hubspot_contact_id

      const [contact, deals] = await Promise.all([
        getContact(contactId).catch(() => null),
        getDealsForContact(contactId).catch(() => []),
      ])

      const deal = deals.find((d) => EXAM_PROGRAM_SLUGS.has(d.program))

      // ── Step 1: patch scores (fast, always runs) ──────────────────────────
      if (deal) {
        await hubspotFetch(`/crm/v3/objects/deals/${deal.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            properties: {
              dutch_intake_a1_score: a1Score,
              dutch_intake_a2_score: a2Score,
              nederlands_beheersing: result.languageLevel,
            },
          }),
        })
      }

      // ── Step 2: generate PDF + patch URL (can fail independently) ─────────
      try {
        const candidateName = contact
          ? `${contact.firstName ?? ''} ${contact.lastName ?? ''}`.trim() || 'Onbekend'
          : 'Onbekend'

        const { renderToBuffer } = await import('@react-pdf/renderer')
        const { ExamResultPDF } = await import('@/lib/exam/pdf')
        const pdfBuffer = await renderToBuffer(
          React.createElement(ExamResultPDF, { candidateName, result, detail }) as unknown as Parameters<typeof renderToBuffer>[0]
        ) as Buffer

        const datePart = new Date(result.completedAt).toISOString().slice(0, 10)
        const namePart = candidateName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
        const fileName = `intake-${namePart}-${datePart}.pdf`

        const pdfUrl = await uploadExamPDF(pdfBuffer, fileName)

        if (deal) {
          await hubspotFetch(`/crm/v3/objects/deals/${deal.id}`, {
            method: 'PATCH',
            body: JSON.stringify({
              properties: { dutch_intake_exam_pdf: pdfUrl },
            }),
          })
        }
      } catch (pdfErr) {
        console.error('exam PDF generation/upload failed', pdfErr)
      }
    }
  } catch (err) {
    console.error('hubspot exam sync failed', err)
  }

  return NextResponse.json({ result })
}
