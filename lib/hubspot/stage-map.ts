import { StageDisplay } from '@/lib/types'

// Maps real HubSpot pipeline stage IDs → applicant-facing display.
// Internal ops stages fall through to the default fallback in getStageDisplay().
// Use {programName} in nextAction to have it replaced with the programme name at render time.

const STAGE_DISPLAY: Record<string, StageDisplay> = {

  // ── application received (leads) ─────────────────────────────────────────
  '167800762':  { label: 'application received', nextAction: "we've received your application. you'll get an email once we've reviewed it.", matchPercent: 10 },  // EiT
  '2284291317': { label: 'application received', nextAction: "we've received your application. you'll get an email once we've reviewed it.", matchPercent: 10 },  // Dutch IT
  '2220476656': { label: 'application received', nextAction: "we've received your application. you'll get an email once we've reviewed it.", matchPercent: 10 },  // Childcare
  '2657348806': { label: 'application received', nextAction: "we've received your application. you'll get an email once we've reviewed it.", matchPercent: 10 },  // Engineering

  // ── reviewing your application (future fit) ───────────────────────────────
  '3466585318': { label: 'reviewing your application', nextAction: "we're reviewing your application. in the meantime, make sure to complete the assessment.", matchPercent: 20 },  // EiT
  '3167554775': { label: 'reviewing your application', nextAction: "we're reviewing your application. in the meantime, make sure to complete the assessment.", matchPercent: 20 },  // Dutch IT
  '3167554780': { label: 'reviewing your application', nextAction: "we're reviewing your application. in the meantime, make sure to complete the assessment.", matchPercent: 20 },  // Childcare
  '3165643998': { label: 'reviewing your application', nextAction: "we're reviewing your application. in the meantime, make sure to complete the assessment.", matchPercent: 20 },  // Engineering

  // ── waiting list — ff talentpool (30%) ────────────────────────────────────
  '3466585319': { label: 'on the waiting list', nextAction: "you're on the waiting list. we'll let you know when a class opens up that fits your profile. in the meantime, make sure your assessment and profile are complete so we can match you when a spot comes up.", matchPercent: 30 },  // EiT
  '3167554776': { label: 'on the waiting list', nextAction: "you're on the waiting list. we'll let you know when a class opens up that fits your profile. in the meantime, make sure your assessment and profile are complete so we can match you when a spot comes up.", matchPercent: 30 },  // Dutch IT
  '3167554781': { label: 'on the waiting list', nextAction: "you're on the waiting list. we'll let you know when a class opens up that fits your profile. in the meantime, make sure your assessment and profile are complete so we can match you when a spot comes up.", matchPercent: 30 },  // Childcare
  '3165643999': { label: 'on the waiting list', nextAction: "you're on the waiting list. we'll let you know when a class opens up that fits your profile. in the meantime, make sure your assessment and profile are complete so we can match you when a spot comes up.", matchPercent: 30 },  // Engineering

  // ── matched with employer — talentpools (60%) ─────────────────────────────
  // EiT
  '3466585320': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // Brunel
  '3466585321': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // Scale-IT
  '3466585322': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // PQR
  '3475770601': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // Boem Security
  '3912495297': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // OCW AI
  // Dutch IT
  '631881951':  { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },
  '3079846104': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // Capgemini
  '3086333160': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // Java (Brunel)
  // Childcare
  '635379176':  { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },
  // Engineering
  '2657348811': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },
  '3070627007': { label: 'matched with an employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // Alliander

  // ── intake interview (70%) ────────────────────────────────────────────────
  '331979759':  { label: 'intake interview', nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.", matchPercent: 70, hasBooking: true },  // EiT
  '589141948':  { label: 'intake interview', nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.", matchPercent: 70, hasBooking: true },  // Dutch IT
  '635379175':  { label: 'intake interview', nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.", matchPercent: 70, hasBooking: true },  // Childcare
  '2657348810': { label: 'intake interview', nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.", matchPercent: 70, hasBooking: true },  // Engineering

  // ── interview with employer — EiT only ────────────────────────────────────
  '331979763': { label: 'interview with employer', nextAction: "we may have a match for you. make sure your profile is up to date.", matchPercent: 60 },  // EiT: Gesprek Werkgever

  // ── offer received — approved (80%) ──────────────────────────────────────
  '331979764':  { label: 'offer received', nextAction: "we think you might be a great fit for the programme. check your email for the next steps.", matchPercent: 80 },  // EiT
  '589141950':  { label: 'offer received', nextAction: "we think you might be a great fit for the programme. check your email for the next steps.", matchPercent: 80 },  // Dutch IT
  '635379180':  { label: 'offer received', nextAction: "we think you might be a great fit for the programme. check your email for the next steps.", matchPercent: 80 },  // Childcare
  '2657810625': { label: 'offer received', nextAction: "we think you might be a great fit for the programme. check your email for the next steps.", matchPercent: 80 },  // Engineering

  // ── sign agreement (90%) ─────────────────────────────────────────────────
  '354724557':  { label: 'sign your agreement', nextAction: "you should receive your participation agreement soon, keep an eye on your inbox.", matchPercent: 90 },  // EiT
  '589141952':  { label: 'sign your agreement', nextAction: "you should receive your participation agreement soon, keep an eye on your inbox.", matchPercent: 90 },  // Dutch IT
  '635379191':  { label: 'sign your agreement', nextAction: "you should receive your participation agreement soon, keep an eye on your inbox.", matchPercent: 90 },  // Childcare
  '2657810624': { label: 'sign your agreement', nextAction: "you should receive your participation agreement soon, keep an eye on your inbox.", matchPercent: 90 },  // Engineering

  // ── starting class (100%) ────────────────────────────────────────────────
  '331979765':  { label: 'starting class', nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.", matchPercent: 100 },  // EiT
  '589141953':  { label: 'starting class', nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.", matchPercent: 100 },  // Dutch IT
  '635379192':  { label: 'starting class', nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.", matchPercent: 100 },  // Childcare
  '2657810626': { label: 'starting class', nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.", matchPercent: 100 },  // Engineering

  // ── current student (100%) ───────────────────────────────────────────────
  '354724558':  { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // EiT: Lopende Klas
  '385302509':  { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // EiT: Lopende klas (zonder match)
  '354724559':  { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // EiT: Alumni
  '305806575':  { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // Dutch IT: Current Student
  '589141954':  { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // Dutch IT: Retention Program
  '635379193':  { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // Childcare: Current Student
  '2520235252': { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // Childcare: Last Month
  '635379386':  { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // Childcare: Retention Program
  '2657810627': { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // Engineering: Current Student
  '2657810628': { label: 'current student', nextAction: "you're in the programme. good luck!", matchPercent: 100 },  // Engineering: Retention Program

  // ── not a match (denied) ──────────────────────────────────────────────────
  '584092630':  { label: 'not a match', nextAction: '', denied: true },  // EiT: Lost
  '394765285':  { label: 'not a match', nextAction: '', denied: true },  // EiT: Lager dan MBO-4
  '1213004998': { label: 'not a match', nextAction: '', denied: true },  // EiT: Lager dan B2
  '354724561':  { label: 'not a match', nextAction: '', denied: true },  // EiT: Mannen
  '386695361':  { label: 'not a match', nextAction: '', denied: true },  // EiT: Unsubscribed
  '396698590':  { label: 'not a match', nextAction: '', denied: true },  // EiT: Kickback kandidaat
  '589141956':  { label: 'not a match', nextAction: '', denied: true },  // Dutch IT: Denied
  '635379388':  { label: 'not a match', nextAction: '', denied: true },  // Childcare: Denied
  '2657810630': { label: 'not a match', nextAction: '', denied: true },  // Engineering: Denied
  '2893916367': { label: 'not a match', nextAction: '', denied: true },  // Engineering: Men

}

export function getStageDisplay(stageId: string): StageDisplay {
  return STAGE_DISPLAY[stageId] ?? {
    label: 'application in progress',
    nextAction: "your application is moving forward — we'll be in touch with an update soon.",
  }
}
