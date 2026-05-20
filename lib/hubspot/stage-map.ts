import { StageDisplay } from '@/lib/types'

// Maps real HubSpot pipeline stage IDs → applicant-facing display.
// EiT stages use Dutch text. Dutch language programme stages use English.
// Use {programName} in nextAction to have it replaced with the programme name at render time.

const STAGE_DISPLAY: Record<string, StageDisplay> = {

  // ── application received ──────────────────────────────────────────────────
  '167800762':  { label: 'aanmelding ontvangen',  nextAction: 'we hebben je aanmelding ontvangen. je krijgt een e-mail zodra we je aanmelding hebben beoordeeld.',                    matchPercent: 10, hasScreeningCall: true },  // EiT
  '2284291317': { label: 'application received',  nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                          matchPercent: 10, hasScreeningCall: true },  // Dutch IT
  '2220476656': { label: 'application received',  nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                          matchPercent: 10, hasScreeningCall: true },  // Dutch Childcare
  '2657348806': { label: 'application received',  nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                          matchPercent: 10, hasScreeningCall: true },  // Dutch Engineering

  // ── reviewing your application → shown as application received (handled automatically) ──
  '3466585318': { label: 'aanmelding ontvangen',  nextAction: 'we hebben je aanmelding ontvangen. je krijgt een e-mail zodra we je aanmelding hebben beoordeeld.',                    matchPercent: 10, hasScreeningCall: true },  // EiT
  '3167554775': { label: 'application received',  nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                          matchPercent: 10, hasScreeningCall: true, hasPaidOption: true },  // Dutch IT — Future Fit
  '3167554780': { label: 'application received',  nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                          matchPercent: 10, hasScreeningCall: true, hasPaidOption: true },  // Dutch Childcare — Future Fit
  '3165643998': { label: 'application received',  nextAction: "we've received your application. you'll get an email once we've reviewed it.",                                          matchPercent: 10, hasScreeningCall: true, hasPaidOption: true },  // Dutch Engineering — Future Fit

  // ── waiting list ──────────────────────────────────────────────────────────
  '3466585319': { label: 'wachtlijst',            nextAction: 'je staat op de wachtlijst. we laten je weten wanneer er een plek beschikbaar komt die bij jouw profiel past. zorg ondertussen dat je assessment en profiel compleet zijn.',  matchPercent: 30, hasScreeningCall: true },  // EiT
  '3167554776': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up that fits your profile. in the meantime, make sure your assessment and profile are complete.",             matchPercent: 30, hasScreeningCall: true, hasPaidOption: true },  // Dutch IT — FF Talentpool
  '3167554781': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up that fits your profile. in the meantime, make sure your assessment and profile are complete.",             matchPercent: 30, hasScreeningCall: true, hasPaidOption: true },  // Dutch Childcare — FF Talentpool
  '3605778643': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up that fits your profile. in the meantime, make sure your assessment and profile are complete.",             matchPercent: 30, hasScreeningCall: true, hasPaidOption: true },  // Dutch Childcare — FF Pre-Talentpool
  '3165643999': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up that fits your profile. in the meantime, make sure your assessment and profile are complete.",             matchPercent: 30, hasScreeningCall: true, hasPaidOption: true },  // Dutch Engineering — FF Talentpool

  // ── misschien een match / possibly matched (EiT) ─────────────────────────
  '3466585320': { label: 'je bent misschien een match', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 50 },  // EiT Brunel
  '3466585321': { label: 'je bent misschien een match', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 50 },  // EiT Scale-IT
  '3466585322': { label: 'je bent misschien een match', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 50 },  // EiT PQR
  '3475770601': { label: 'je bent misschien een match', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 50 },  // EiT Boem Security
  '3912495297': { label: 'je bent misschien een match', nextAction: 'we hebben mogelijk een match voor je. zorg dat je profiel up-to-date is.', matchPercent: 50 },  // EiT OCW AI

  // ── matched with employer (non-EiT — not applicable, shown as waiting list) ─
  '631881951':  { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch IT
  '589141955':  { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch IT — On Hold
  '3079846104': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch IT Capgemini
  '3086333160': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch IT Java (Brunel)
  '635379176':  { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch Childcare
  '635379387':  { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch Childcare — On Hold
  '2657348811': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch Engineering
  '2657810629': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch Engineering — On Hold
  '3070627007': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up.",  matchPercent: 30 },  // Dutch Engineering Alliander

  // ── intake interview (70%) ────────────────────────────────────────────────
  '331979759':  { label: 'intakegesprek',         nextAction: 'we nodigen je graag uit voor een intakegesprek. check je e-mail of plan je intake direct hieronder.',                  matchPercent: 70, hasBooking: true },  // EiT
  '589141948':  { label: 'intake interview',      nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.",                matchPercent: 70, hasBooking: true },  // Dutch IT
  '635379175':  { label: 'intake interview',      nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.",                matchPercent: 70, hasBooking: true },  // Dutch Childcare
  '2657348810': { label: 'intake interview',      nextAction: "we'd like to invite you for an intake interview. check your email or book your intake directly below.",                matchPercent: 70, hasBooking: true },  // Dutch Engineering

  // ── interview with employer — EiT only ────────────────────────────────────
  '331979763':  { label: 'interview met werkgever', nextAction: 'je bent gematcht met een werkgever. we nemen contact met je op om een interview in te plannen.', matchPercent: 75 },  // EiT

  // ── offer / spot opened up (80%) ─────────────────────────────────────────
  '331979764':  { label: 'je bent gematched',     nextAction: 'je kunt nu deelnemen aan het programma. we nemen binnenkort contact met je op voor de volgende stappen.',             matchPercent: 80 },  // EiT
  '589141950':  { label: 'a spot has opened up',  nextAction: "you can now join the programme. we will be in touch with the next steps.",                                              matchPercent: 80 },  // Dutch IT
  '635379180':  { label: 'a spot has opened up',  nextAction: "you can now join the programme. we will be in touch with the next steps.",                                              matchPercent: 80 },  // Dutch Childcare
  '2657810625': { label: 'a spot has opened up',  nextAction: "you can now join the programme. we will be in touch with the next steps.",                                              matchPercent: 80 },  // Dutch Engineering

  // ── sign agreement (90%) ─────────────────────────────────────────────────
  '354724557':  { label: 'onderteken je overeenkomst', nextAction: 'je ontvangt binnenkort je deelnameovereenkomst, houd je inbox in de gaten.',                                     matchPercent: 90 },  // EiT
  '589141952':  { label: 'sign your agreement',   nextAction: 'you should receive your participation agreement soon, keep an eye on your inbox.',                                     matchPercent: 90 },  // Dutch IT
  '635379191':  { label: 'sign your agreement',   nextAction: 'you should receive your participation agreement soon, keep an eye on your inbox.',                                     matchPercent: 90 },  // Dutch Childcare
  '2657810624': { label: 'sign your agreement',   nextAction: 'you should receive your participation agreement soon, keep an eye on your inbox.',                                     matchPercent: 90 },  // Dutch Engineering

  // ── starting class (100%) ────────────────────────────────────────────────
  '331979765':  { label: 'start van de klas',     nextAction: 'welkom bij het {programName} programma! we sturen je alles wat je nodig hebt om te beginnen.',                        matchPercent: 100 },  // EiT
  '589141953':  { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",                           matchPercent: 100 },  // Dutch IT
  '635379192':  { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",                           matchPercent: 100 },  // Dutch Childcare
  '2657810626': { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",                           matchPercent: 100 },  // Dutch Engineering

  // ── current student → shown as starting class ────────────────────────────
  '354724558':  { label: 'start van de klas',     nextAction: 'welkom bij het {programName} programma! we sturen je alles wat je nodig hebt om te beginnen.',  matchPercent: 100 },  // EiT: Lopende Klas
  '385302509':  { label: 'start van de klas',     nextAction: 'welkom bij het {programName} programma! we sturen je alles wat je nodig hebt om te beginnen.',  matchPercent: 100 },  // EiT: Lopende klas (zonder match)
  '354724559':  { label: 'start van de klas',     nextAction: 'welkom bij het {programName} programma! we sturen je alles wat je nodig hebt om te beginnen.',  matchPercent: 100 },  // EiT: Alumni
  '305806575':  { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",     matchPercent: 100 },  // Dutch IT
  '589141954':  { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",     matchPercent: 100 },  // Dutch IT: Retention
  '635379193':  { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",     matchPercent: 100 },  // Dutch Childcare
  '2520235252': { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",     matchPercent: 100 },  // Dutch Childcare: Last Month
  '635379386':  { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",     matchPercent: 100 },  // Dutch Childcare: Retention
  '2657810627': { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",     matchPercent: 100 },  // Dutch Engineering
  '2657810628': { label: 'starting class',        nextAction: "welcome to the {programName} programme! we'll send you everything you need to get started.",     matchPercent: 100 },  // Dutch Engineering: Retention

  // ── Dutch Healthcare ─────────────────────────────────────────────────────
  '5272071401': { label: 'application received',  nextAction: "we've received your application. make sure your profile is complete so we can review it.",                            matchPercent: 10 },  // Healthcare: Lead
  '5272071402': { label: 'on the waiting list',   nextAction: "you're on the waiting list. we'll let you know when a spot opens up that fits your profile.",                         matchPercent: 30 },  // Healthcare: FF Talentpool
  '5272071403': { label: 'a spot has opened up',  nextAction: "you can now join the programme. we will be in touch with the next steps.",                                            matchPercent: 80 },  // Healthcare: Qualified

  // ── geen match (denied) ───────────────────────────────────────────────────
  '584092630':  { label: 'geen match', nextAction: 'helaas ben je geen match voor ons programma.', denied: true },
  '394765285':  { label: 'geen match', nextAction: 'helaas ben je geen match voor ons programma.', denied: true },
  '1213004998': { label: 'geen match', nextAction: 'helaas ben je geen match voor ons programma.', denied: true },
  '354724561':  { label: 'geen match', nextAction: 'helaas ben je geen match voor ons programma.', denied: true },
  '386695361':  { label: 'geen match', nextAction: 'helaas ben je geen match voor ons programma.', denied: true },
  '396698590':  { label: 'geen match', nextAction: 'helaas ben je geen match voor ons programma.', denied: true },
  '589141956':  { label: 'geen match', nextAction: 'unfortunately you are not a match for our programme.', denied: true },
  '635379388':  { label: 'geen match', nextAction: 'unfortunately you are not a match for our programme.', denied: true },
  '2657810630': { label: 'geen match', nextAction: 'unfortunately you are not a match for our programme.', denied: true },
  '2893916367': { label: 'geen match', nextAction: 'unfortunately you are not a match for our programme.', denied: true },
  '5272075499': { label: 'geen match', nextAction: 'unfortunately you are not a match for our programme.', denied: true },  // Healthcare: Lost

}

export function getStageDisplay(stageId: string): StageDisplay {
  return STAGE_DISPLAY[stageId] ?? {
    label: 'application in progress',
    nextAction: "your application is moving forward — we'll be in touch with an update soon.",
  }
}
