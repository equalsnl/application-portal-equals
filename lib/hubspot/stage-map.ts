import { StageDisplay } from '@/lib/types'

// Maps real HubSpot pipeline stage IDs → applicant-facing display.
// EiT stages use Dutch text. Dutch language programme stages use English.
// Use {programName} in nextAction to have it replaced with the programme name at render time.

const STAGE_DISPLAY: Record<string, StageDisplay> = {

  // ── application received ──────────────────────────────────────────────────
  '167800762':  { label: 'aanmelding ontvangen',    nextAction: 'we hebben je aanmelding ontvangen. je krijgt een e-mail zodra we je aanmelding hebben beoordeeld.',                                   matchPercent: 10, hasScreeningCall: true },  // EiT
  '2284291317': { label: 'application received',    nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                                         matchPercent: 10, hasScreeningCall: true },  // Dutch IT
  '2220476656': { label: 'application received',    nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                                         matchPercent: 10, hasScreeningCall: true },  // Childcare
  '2657348806': { label: 'application received',    nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                                         matchPercent: 10, hasScreeningCall: true },  // Engineering

  // ── reviewing your application ────────────────────────────────────────────
  '3466585318': { label: 'aanmelding in beoordeling', nextAction: 'we bekijken je aanmelding. zorg ondertussen dat je de assessment hebt gedaan.',                                                     matchPercent: 20, hasScreeningCall: true },  // EiT
  '3167554775': { label: 'reviewing your application', nextAction: "we're reviewing your application. in the meantime, make sure to complete the assessment.",                                          matchPercent: 20, hasScreeningCall: true },  // Dutch IT
  '3167554780': { label: 'reviewing your application', nextAction: "we're reviewing your application. in the meantime, make sure to complete the assessment.",                                          matchPercent: 20, hasScreeningCall: true },  // Childcare
  '3165643998': { label: 'reviewing your application', nextAction: "we're reviewing your application. in the meantime, make sure to complete the assessment.",                                          matchPercent: 20, hasScreeningCall: true },  // Engineering

  // ── waiting list ──────────────────────────────────────────────────────────
  '3466585319': { label: 'wachtlijst',              nextAction: 'je staat op de wachtlijst. we laten je weten wanneer er een klas beschikbaar komt die bij jouw profiel past. zorg ondertussen dat je assessment en profiel compleet zijn zodat we je kunnen koppelen wanneer er een plek vrijkomt.',  matchPercent: 30, hasScreeningCall: true },  // EiT
  '3167554776': { label: 'on the waiting list',     nextAction: "you're on the waiting list. we'll let you know when a class opens up that fits your profile. in the meantime, make sure your assessment and profile are complete so we can match you when a spot comes up.",                            matchPercent: 30, hasScreeningCall: true },  // Dutch IT
  '3167554781': { label: 'on the waiting list',     nextAction: "you're on the waiting list. we'll let you know when a class opens up that fits your profile. in the meantime, make sure your assessment and profile are complete so we can match you when a spot comes up.",                            matchPercent: 30, hasScreeningCall: true },  // Childcare
  '3165643999': { label: 'on the waiting list',     nextAction: "you're on the waiting list. we'll let you know when a class opens up that fits your profile. in the meantime, make sure your assessment and profile are complete so we can match you when a spot comes up.",                            matchPercent: 30, hasScreeningCall: true },  // Engineering

  // ── matched with employer (60%) ───────────────────────────────────────────
  '3466585320': { label: 'gekoppeld aan werkgever', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 60 },  // EiT Brunel
  '3466585321': { label: 'gekoppeld aan werkgever', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 60 },  // EiT Scale-IT
  '3466585322': { label: 'gekoppeld aan werkgever', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 60 },  // EiT PQR
  '3475770601': { label: 'gekoppeld aan werkgever', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 60 },  // EiT Boem Security
  '3912495297': { label: 'gekoppeld aan werkgever', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 60 },  // EiT OCW AI
  '631881951':  { label: 'matched with an employer', nextAction: 'we may have a match for you. make sure your profile is up to date.',       matchPercent: 60 },  // Dutch IT
  '3079846104': { label: 'matched with an employer', nextAction: 'we may have a match for you. make sure your profile is up to date.',       matchPercent: 60 },  // Dutch IT Capgemini
  '3086333160': { label: 'matched with an employer', nextAction: 'we may have a match for you. make sure your profile is up to date.',       matchPercent: 60 },  // Dutch IT Java (Brunel)
  '635379176':  { label: 'matched with an employer', nextAction: 'we may have a match for you. make sure your profile is up to date.',       matchPercent: 60 },  // Childcare
  '2657348811': { label: 'matched with an employer', nextAction: 'we may have a match for you. make sure your profile is up to date.',       matchPercent: 60 },  // Engineering
  '3070627007': { label: 'matched with an employer', nextAction: 'we may have a match for you. make sure your profile is up to date.',       matchPercent: 60 },  // Engineering Alliander

  // ── intake interview (70%) ────────────────────────────────────────────────
  '331979759':  { label: 'intakegesprek',           nextAction: 'we nodigen je graag uit voor een intakegesprek. check je e-mail of plan je intake direct hieronder.',                                 matchPercent: 70, hasBooking: true },  // EiT
  '589141948':  { label: 'intake interview',        nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.",                                matchPercent: 70, hasBooking: true },  // Dutch IT
  '635379175':  { label: 'intake interview',        nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.",                                matchPercent: 70, hasBooking: true },  // Childcare
  '2657348810': { label: 'intake interview',        nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.",                                matchPercent: 70, hasBooking: true },  // Engineering

  // ── interview with employer — EiT only ────────────────────────────────────
  '331979763':  { label: 'gesprek met werkgever',   nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 60 },  // EiT

  // ── offer received (80%) ─────────────────────────────────────────────────
  '331979764':  { label: 'aanbod ontvangen',        nextAction: 'we denken dat je een goede match bent voor het programma. check je e-mail voor de volgende stappen.',                                 matchPercent: 80 },  // EiT
  '589141950':  { label: 'offer received',          nextAction: "we think you might be a great fit for the programme. check your email for the next steps.",                                            matchPercent: 80 },  // Dutch IT
  '635379180':  { label: 'offer received',          nextAction: "we think you might be a great fit for the programme. check your email for the next steps.",                                            matchPercent: 80 },  // Childcare
  '2657810625': { label: 'offer received',          nextAction: "we think you might be a great fit for the programme. check your email for the next steps.",                                            matchPercent: 80 },  // Engineering

  // ── sign agreement (90%) ─────────────────────────────────────────────────
  '354724557':  { label: 'onderteken je overeenkomst', nextAction: 'je ontvangt binnenkort je deelnameovereenkomst, houd je inbox in de gaten.',                                                       matchPercent: 90 },  // EiT
  '589141952':  { label: 'sign your agreement',     nextAction: 'you should receive your participation agreement soon, keep an eye on your inbox.',                                                     matchPercent: 90 },  // Dutch IT
  '635379191':  { label: 'sign your agreement',     nextAction: 'you should receive your participation agreement soon, keep an eye on your inbox.',                                                     matchPercent: 90 },  // Childcare
  '2657810624': { label: 'sign your agreement',     nextAction: 'you should receive your participation agreement soon, keep an eye on your inbox.',                                                     matchPercent: 90 },  // Engineering

  // ── starting class (100%) ────────────────────────────────────────────────
  '331979765':  { label: 'start van de klas',       nextAction: 'welkom bij het {programName} programma! we sturen je alles wat je nodig hebt om te beginnen.',                                        matchPercent: 100 },  // EiT
  '589141953':  { label: 'starting class',          nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",                                           matchPercent: 100 },  // Dutch IT
  '635379192':  { label: 'starting class',          nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",                                           matchPercent: 100 },  // Childcare
  '2657810626': { label: 'starting class',          nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",                                           matchPercent: 100 },  // Engineering

  // ── current student (100%) ───────────────────────────────────────────────
  '354724558':  { label: 'huidige deelnemer', nextAction: 'je doet mee aan het programma. veel succes!', matchPercent: 100 },  // EiT: Lopende Klas
  '385302509':  { label: 'huidige deelnemer', nextAction: 'je doet mee aan het programma. veel succes!', matchPercent: 100 },  // EiT: Lopende klas (zonder match)
  '354724559':  { label: 'huidige deelnemer', nextAction: 'je doet mee aan het programma. veel succes!', matchPercent: 100 },  // EiT: Alumni
  '305806575':  { label: 'current student',   nextAction: "you're in the programme. good luck!",         matchPercent: 100 },  // Dutch IT
  '589141954':  { label: 'current student',   nextAction: "you're in the programme. good luck!",         matchPercent: 100 },  // Dutch IT: Retention
  '635379193':  { label: 'current student',   nextAction: "you're in the programme. good luck!",         matchPercent: 100 },  // Childcare
  '2520235252': { label: 'current student',   nextAction: "you're in the programme. good luck!",         matchPercent: 100 },  // Childcare: Last Month
  '635379386':  { label: 'current student',   nextAction: "you're in the programme. good luck!",         matchPercent: 100 },  // Childcare: Retention
  '2657810627': { label: 'current student',   nextAction: "you're in the programme. good luck!",         matchPercent: 100 },  // Engineering
  '2657810628': { label: 'current student',   nextAction: "you're in the programme. good luck!",         matchPercent: 100 },  // Engineering: Retention

  // ── not a match (denied) ──────────────────────────────────────────────────
  '584092630':  { label: 'not a match', nextAction: '', denied: true },
  '394765285':  { label: 'not a match', nextAction: '', denied: true },
  '1213004998': { label: 'not a match', nextAction: '', denied: true },
  '354724561':  { label: 'not a match', nextAction: '', denied: true },
  '386695361':  { label: 'not a match', nextAction: '', denied: true },
  '396698590':  { label: 'not a match', nextAction: '', denied: true },
  '589141956':  { label: 'not a match', nextAction: '', denied: true },
  '635379388':  { label: 'not a match', nextAction: '', denied: true },
  '2657810630': { label: 'not a match', nextAction: '', denied: true },
  '2893916367': { label: 'not a match', nextAction: '', denied: true },

}

export function getStageDisplay(stageId: string): StageDisplay {
  return STAGE_DISPLAY[stageId] ?? {
    label: 'application in progress',
    nextAction: "your application is moving forward — we'll be in touch with an update soon.",
  }
}
