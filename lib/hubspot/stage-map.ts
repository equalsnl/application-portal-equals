import { StageDisplay } from '@/lib/types'

// Maps real HubSpot pipeline stage IDs → applicant-facing display.
// Internal ops stages (screening calls, called #1-3, etc.) are not listed here
// and fall through to the default fallback in getStageDisplay().

const STAGE_DISPLAY: Record<string, StageDisplay> = {

  // ── application received (leads) ─────────────────────────────────────────
  '167800762':  { label: 'application received', nextAction: "we've received your application — we'll be in touch soon." },  // EiT: Nieuwe Lead
  '2284291317': { label: 'application received', nextAction: "we've received your application — we'll be in touch soon." },  // Dutch IT: Leads
  '2220476656': { label: 'application received', nextAction: "we've received your application — we'll be in touch soon." },  // Childcare: Leads
  '2657348806': { label: 'application received', nextAction: "we've received your application — we'll be in touch soon." },  // Engineering: Leads

  // ── reviewing your application (future fit) ───────────────────────────────
  '3466585318': { label: 'reviewing your application', nextAction: "we're assessing your profile — we'll be in touch." },   // EiT
  '3167554775': { label: 'reviewing your application', nextAction: "we're assessing your profile — we'll be in touch." },   // Dutch IT
  '3167554780': { label: 'reviewing your application', nextAction: "we're assessing your profile — we'll be in touch." },   // Childcare
  '3165643998': { label: 'reviewing your application', nextAction: "we're assessing your profile — we'll be in touch." },   // Engineering

  // ── waiting list — ff talentpool (50%) ────────────────────────────────────
  '3466585319': { label: 'on the waiting list', nextAction: "you're a potential fit — we'll reach out when a spot opens.", matchPercent: 50 },  // EiT
  '3167554776': { label: 'on the waiting list', nextAction: "you're a potential fit — we'll reach out when a spot opens.", matchPercent: 50 },  // Dutch IT
  '3167554781': { label: 'on the waiting list', nextAction: "you're a potential fit — we'll reach out when a spot opens.", matchPercent: 50 },  // Childcare
  '3165643999': { label: 'on the waiting list', nextAction: "you're a potential fit — we'll reach out when a spot opens.", matchPercent: 50 },  // Engineering

  // ── matched with employer — talentpools (70%) ─────────────────────────────
  // EiT
  '3466585320': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // Brunel
  '3466585321': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // Scale-IT
  '3466585322': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // PQR
  '3475770601': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // Boem Security
  '3912495297': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // OCW AI
  // Dutch IT
  '631881951':  { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // General
  '3079846104': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // Capgemini
  '3086333160': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // Java (Brunel)
  // Childcare
  '635379176':  { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // General
  // Engineering
  '2657348811': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // General
  '3070627007': { label: 'matched with an employer', nextAction: "you've been added to an employer's shortlist — we'll be in touch.", matchPercent: 70 },  // Alliander

  // ── intake interview ──────────────────────────────────────────────────────
  '331979759':  { label: 'intake interview', nextAction: "you've been invited for an intake interview — check your email for the details." },  // EiT
  '589141948':  { label: 'intake interview', nextAction: "you've been invited for an intake interview — check your email for the details." },  // Dutch IT
  '635379175':  { label: 'intake interview', nextAction: "you've been invited for an intake interview — check your email for the details." },  // Childcare
  '2657348810': { label: 'intake interview', nextAction: "you've been invited for an intake interview — check your email for the details." },  // Engineering

  // ── interview with employer — EiT only ────────────────────────────────────
  '331979763': { label: 'interview with employer', nextAction: "you've been invited to meet an employer — check your email for the details." },  // EiT: Gesprek Werkgever

  // ── offer received — approved (90%) ──────────────────────────────────────
  '331979764':  { label: 'offer received', nextAction: "congratulations — check your email for the next steps.", matchPercent: 90 },  // EiT: Contract tekenen werkgever
  '589141950':  { label: 'offer received', nextAction: "congratulations — check your email for the next steps.", matchPercent: 90 },  // Dutch IT: Approved (Maureen)
  '635379180':  { label: 'offer received', nextAction: "congratulations — check your email for the next steps.", matchPercent: 90 },  // Childcare: Approved (Maureen)
  '2657810625': { label: 'offer received', nextAction: "congratulations — check your email for the next steps.", matchPercent: 90 },  // Engineering: Approved (Maureen)

  // ── sign agreement ────────────────────────────────────────────────────────
  '354724557':  { label: 'sign your agreement', nextAction: "check your email for the participation agreement — please sign it to confirm your spot." },  // EiT: Deelname overeenkomst tekenen
  '589141952':  { label: 'sign your agreement', nextAction: "check your email for the participation agreement — please sign it to confirm your spot." },  // Dutch IT
  '635379191':  { label: 'sign your agreement', nextAction: "check your email for the participation agreement — please sign it to confirm your spot." },  // Childcare
  '2657810624': { label: 'sign your agreement', nextAction: "check your email for the participation agreement — please sign it to confirm your spot." },  // Engineering

  // ── starting class ────────────────────────────────────────────────────────
  '331979765':  { label: 'starting class', nextAction: "welcome — you're confirmed for the programme. check your email for onboarding details." },  // EiT: Onboarding start klas
  '589141953':  { label: 'starting class', nextAction: "welcome — you're confirmed for the programme. check your email for onboarding details." },  // Dutch IT: Upcoming Student
  '635379192':  { label: 'starting class', nextAction: "welcome — you're confirmed for the programme. check your email for onboarding details." },  // Childcare: Upcoming Student
  '2657810626': { label: 'starting class', nextAction: "welcome — you're confirmed for the programme. check your email for onboarding details." },  // Engineering: Upcoming Student

  // ── current student ───────────────────────────────────────────────────────
  '354724558':  { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // EiT: Lopende Klas
  '385302509':  { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // EiT: Lopende klas (zonder match)
  '354724559':  { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // EiT: Alumni
  '305806575':  { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // Dutch IT: Current Student
  '589141954':  { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // Dutch IT: Retention Program
  '635379193':  { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // Childcare: Current Student
  '2520235252': { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // Childcare: Last Month - Current Student
  '635379386':  { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // Childcare: Retention Program
  '2657810627': { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // Engineering: Current Student
  '2657810628': { label: 'current student', nextAction: "you're currently in the programme — good luck!" },  // Engineering: Retention Program

  // ── not a match (denied) ──────────────────────────────────────────────────
  '584092630':  { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // EiT: Lost
  '394765285':  { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // EiT: Lager dan MBO-4
  '1213004998': { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // EiT: Lager dan B2
  '354724561':  { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // EiT: Mannen
  '386695361':  { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // EiT: Unsubscribed
  '396698590':  { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // EiT: Kickback kandidaat
  '589141956':  { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // Dutch IT: Denied
  '635379388':  { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // Childcare: Denied
  '2657810630': { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // Engineering: Denied
  '2893916367': { label: 'not a match', nextAction: "unfortunately you're not a match for this programme right now.", denied: true },  // Engineering: Men

}

export function getStageDisplay(stageId: string): StageDisplay {
  return STAGE_DISPLAY[stageId] ?? {
    label: 'application in progress',
    nextAction: "your application is moving forward — we'll be in touch with an update soon.",
  }
}
