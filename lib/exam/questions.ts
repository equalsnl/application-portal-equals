import type { ExamSection } from './types'

export const EXAM_SECTIONS: ExamSection[] = [
  // ── 1. Luister A1 ─────────────────────────────────────────────────────────
  {
    id: 'luister_a1',
    title: 'Luisterexamen A1',
    audioUrl: '/assets/audio/luister-a1.mp3',
    context: 'Meneer Smit heeft een afspraak bij de huisarts. Luister naar de dialoog en beantwoord de vragen.',
    pointsPerQuestion: 1,
    questions: [
      {
        type: 'mc',
        id: 'la1_1',
        question: 'Waarom is meneer Smit bij de huisarts?',
        options: [
          { value: 'A', label: 'Hij heeft pijn aan zijn hand' },
          { value: 'B', label: 'Hij heeft rode bultjes' },
          { value: 'C', label: 'Hij kan niet slapen' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_2',
        question: 'Waar heeft meneer Smit bultjes?',
        options: [
          { value: 'A', label: 'Op zijn handen' },
          { value: 'B', label: 'Op zijn gezicht' },
          { value: 'C', label: 'Op zijn armen, benen, buik en rug' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_3',
        question: 'Hoelang heeft meneer Smit de klachten?',
        options: [
          { value: 'A', label: 'Sinds gisteren' },
          { value: 'B', label: 'Sinds gisteravond' },
          { value: 'C', label: 'Sinds gistermiddag' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_4',
        question: 'Wat heeft meneer Smit gisteren gedaan?',
        options: [
          { value: 'A', label: 'Gewerkt, gevoetbald en een biertje gedronken' },
          { value: 'B', label: 'Gewerkt, tv gekeken en een biertje gedronken' },
          { value: 'C', label: 'Gewerkt en tv gekeken' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_5',
        question: 'Wat heeft meneer Smit gegeten?',
        options: [
          { value: 'A', label: 'Fruit' },
          { value: 'B', label: 'Groenten' },
          { value: 'C', label: 'Dat zegt hij niet' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_6',
        question: 'Wat geeft de huisarts aan meneer Smit?',
        options: [
          { value: 'A', label: 'Een allergie' },
          { value: 'B', label: 'Een zalf' },
          { value: 'C', label: 'Niets' },
        ],
      },
    ],
  },

  // ── 2. Luister A2 ─────────────────────────────────────────────────────────
  {
    id: 'luister_a2',
    title: 'Luisterexamen A2',
    audioUrl: '/assets/audio/luister-a2.mp3',
    context: 'Sam gaat naar de politie nadat zijn portemonnee is gestolen. Luister naar de dialoog en beantwoord de vragen.',
    pointsPerQuestion: 1,
    questions: [
      {
        type: 'mc',
        id: 'la2_1',
        question: 'Waarom is Sam bij de politie?',
        options: [
          { value: 'A', label: 'Hij heeft een vraag' },
          { value: 'B', label: 'Hij wil aangifte doen' },
          { value: 'C', label: 'Hij is zijn tas kwijt' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_2',
        question: 'Waar lag de portemonnee van Sam, voordat hij werd gestolen?',
        options: [
          { value: 'A', label: 'Op zijn stoel' },
          { value: 'B', label: 'Op tafel' },
          { value: 'C', label: 'In zijn tas' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_3',
        question: 'Met wie was Sam op het terras?',
        options: [
          { value: 'A', label: 'Zijn buurman' },
          { value: 'B', label: 'Zijn collega' },
          { value: 'C', label: 'Zijn buurman en zijn collega' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_4',
        question: 'Hoe ziet de portemonnee van Sam eruit?',
        options: [
          { value: 'A', label: 'Hij is rood en nieuw' },
          { value: 'B', label: 'Hij is rood en oud' },
          { value: 'C', label: 'Hij is rood, klein en nieuw' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_5',
        question: 'Hoeveel geld zat er in de portemonnee?',
        options: [
          { value: 'A', label: 'Vijf euro' },
          { value: 'B', label: 'Tien euro' },
          { value: 'C', label: 'Vijftien euro' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_6',
        question: 'Welk advies geeft de politie aan Sam?',
        options: [
          { value: 'A', label: 'Hij moet al zijn geld pinnen' },
          { value: 'B', label: 'Hij moet zijn telefoonnummer opschrijven' },
          { value: 'C', label: 'Hij moet zijn bankpas laten blokkeren' },
        ],
      },
    ],
  },

  // ── 3. Lees A1 ────────────────────────────────────────────────────────────
  {
    id: 'lees_a1',
    title: 'Leesexamen A1',
    pointsPerQuestion: 1,
    readingText: `Minder vrije tijd

Werken. We hebben minder vrije tijd en we werken meer. Ook vrouwen zijn meer gaan werken. We hebben het nu drukker. Soms is dat lastig, want het werk thuis moet wel gedaan worden: schoonmaken, boodschappen doen, eten koken. En we moeten spelen met de kinderen.

Onderweg. Ook zijn we lang onderweg naar ons werk. Veel mensen reizen met de auto. En het is altijd druk op de wegen. We staan soms lang in de file. We zitten nu 19 uur per week naar onze apparaten te kijken. Dat komt vooral door de sociale media, zoals Facebook.

Gezin. Omdat we minder vrije tijd hebben, gaan we minder naar vrienden. Nu zien we onze vrienden nog maar 9 uur per week. Vroeger was dat 13 uur.`,
    vocabulary: [
      { term: 'de vrije tijd', definition: 'tijd voor jezelf' },
      { term: 'het druk hebben', definition: 'veel dingen moeten doen' },
      { term: 'het gezin', definition: 'vader, moeder en de kinderen' },
      { term: 'lastig', definition: 'moeilijk, vervelend, een probleem' },
      { term: 'onderweg zijn', definition: 'reizen (met de auto, trein of bus)' },
      { term: 'de weg', definition: 'de straat' },
      { term: 'de file', definition: 'een lange rij auto\'s die stilstaat of heel langzaam rijdt' },
    ],
    exerciseLabel: 'Oefening 1 — beantwoord de vragen',
    questions: [
      {
        type: 'mc',
        id: 'la1_q1',
        question: 'Wat is waar?',
        options: [
          { value: 'A', label: 'Nederlanders hebben nu meer vrije tijd en meer tijd voor het gezin.' },
          { value: 'B', label: 'Nederlanders rijden minder met de auto en hebben meer tijd voor familie en vrienden.' },
          { value: 'C', label: 'Nederlanders hebben nu minder vrije tijd en ze werken meer.' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_q2',
        question: 'Wat staat er in de tekst over vrouwen?',
        options: [
          { value: 'A', label: 'Vrouwen werken nu minder dan vroeger.' },
          { value: 'B', label: 'Vrouwen werken even veel als vroeger.' },
          { value: 'C', label: 'Vrouwen werken nu meer.' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_q3',
        question: 'Wat is lastig?',
        options: [
          { value: 'A', label: 'We kijken regelmatig tv en gaan per week naar vrienden.' },
          { value: 'B', label: 'We hebben minder tijd om te spelen met de kinderen.' },
          { value: 'C', label: 'We werken nu meer dan vroeger.' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_q4',
        question: 'Waarom staan ze lang in de file?',
        options: [
          { value: 'A', label: 'Omdat het altijd druk is op de wegen.' },
          { value: 'B', label: 'Omdat we ver van ons werk wonen.' },
          { value: 'C', label: 'Omdat we boodschappen moeten doen en bij vrienden op bezoek gaan.' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_q5',
        question: 'Wat doen we meer uren per week?',
        options: [
          { value: 'A', label: 'Onze vrienden zien.' },
          { value: 'B', label: 'Naar de televisie en de telefoon kijken.' },
        ],
      },
      {
        type: 'mc',
        id: 'la1_q6',
        question: 'Hoeveel uur zien we onze vrienden minder dan vroeger?',
        options: [
          { value: 'A', label: '3 uur' },
          { value: 'B', label: '4 uur' },
          { value: 'C', label: '6 uur' },
        ],
      },
      // Oefening 2 — matching
      {
        type: 'match',
        items: [
          { id: 'm1', label: 'het druk ...' },
          { id: 'm2', label: 'boodschappen ...' },
          { id: 'm3', label: 'eten ...' },
          { id: 'm4', label: 'met de kinderen ...' },
          { id: 'm5', label: 'met de auto ...' },
          { id: 'm6', label: 'in de file ...' },
        ],
        options: [
          { value: 'a', label: 'a. spelen' },
          { value: 'b', label: 'b. reizen' },
          { value: 'c', label: 'c. doen' },
          { value: 'd', label: 'd. staan' },
          { value: 'e', label: 'e. hebben' },
          { value: 'f', label: 'f. koken' },
        ],
      },
    ],
  },

  // ── 4. Lees A2 ────────────────────────────────────────────────────────────
  {
    id: 'lees_a2',
    title: 'Leesexamen A2',
    pointsPerQuestion: 1,
    readingText: `Nederlanders leven gezonder

Nederlanders leven iets gezonder, zo blijkt uit een onderzoek van het CBS. Het CBS (Centraal Bureau voor de Statistiek) is een belangrijk onderzoeksbureau in Nederland.

Bewegen. Veel Nederlanders bewegen te weinig. Dit is ongezond als je minder dan één uur per dag beweegt. Kinderen tussen 12 en 18 jaar moeten nog meer bewegen. Alleen jongeren bewegen nog minder dan vroeger.

Roken. Vroeger rookten Nederlanders veel meer. Maar ook dat is nu aan het veranderen. Op dit moment roken ongeveer 3,5 miljoen Nederlanders. In 2001 waren dat er nog 4,5 miljoen. In totaal roken we nu nog slechts 25 miljard sigaretten per jaar.

Dik. Wat ook niet zo gezond is: veel Nederlanders zijn te dik. Bijna veertien procent heeft zelfs obesitas: ze wegen zo veel dat het gevaarlijk is voor hun gezondheid. Mensen die te dik zijn hebben meer kans op suikerzichte, hoge bloeddruk, hart- en vaatziekten, rugklachten, gewrichtsklachten en sommige soorten kanker.`,
    vocabulary: [
      { term: 'iets gezonder', definition: 'een beetje gezonder' },
      { term: 'bewegen', definition: 'sporten, lopen, fietsen etc. (alles wat je doet als je niet stil zit)' },
      { term: 'dat blijkt uit', definition: 'dat kan je lezen in' },
      { term: 'het onderzoek', definition: 'informatie over iets verzamelen en publiceren' },
      { term: 'vooral', definition: 'het meest, meer dan andere groepen' },
      { term: 'wegen', definition: 'hoe zwaar je bent (hoeveel kilo\'s)' },
      { term: 'suikerzieke', definition: 'diabetes' },
      { term: 'gewrichten', definition: 'knieën, schouders, enkels etc.' },
    ],
    exerciseLabel: 'Oefening 1 — beantwoord de vragen',
    questions: [
      {
        type: 'mc',
        id: 'la2_q1',
        question: 'Wat is waar?',
        options: [
          { value: 'A', label: 'Nederlanders eten te veel vlees en sporten te weinig.' },
          { value: 'B', label: 'Nederlanders rijden te veel met de auto en fietsen te weinig.' },
          { value: 'C', label: 'Nederlanders leven gezonder, maar bewegen nog niet genoeg.' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_q2',
        question: 'Wat staat er in de tekst over jongeren?',
        options: [
          { value: 'A', label: 'Nederlandse jongeren zijn gezonder dan jongeren uit andere landen.' },
          { value: 'B', label: 'Nederlandse jongeren roken meer dan jongeren uit andere landen.' },
          { value: 'C', label: 'Nederlandse jongeren bewegen te weinig.' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_q3',
        question: 'Nederlanders roken minder dan vroeger. Waarom?',
        options: [
          { value: 'A', label: 'Roken is niet lekker.' },
          { value: 'B', label: 'Buiten roken is verboden.' },
          { value: 'C', label: 'Sigaretten zijn duur, en roken is ongezond.' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_q4',
        question: 'Hoeveel Nederlanders roken er nu?',
        options: [
          { value: 'A', label: '3,5 miljoen Nederlanders.' },
          { value: 'B', label: '4,5 miljoen Nederlanders.' },
          { value: 'C', label: '1,5 miljoen meer dan in 2016.' },
        ],
      },
      {
        type: 'mc',
        id: 'la2_q5',
        question: 'Wat is obesitas?',
        options: [
          { value: 'A', label: 'Dat je zo veel weegt dat het gevaarlijk is voor je gezondheid.' },
          { value: 'B', label: 'Dat je niet genoeg eet om gezond te blijven.' },
          { value: 'C', label: 'Dat je te weinig beweegt.' },
        ],
      },
      // Oefening 2 — matching (find the synonym/definition)
      {
        type: 'match',
        items: [
          { id: 'n1', label: 'gezond' },
          { id: 'n2', label: 'dat blijkt uit het onderzoek' },
          { id: 'n3', label: 'bewegen' },
          { id: 'n4', label: 'vooral' },
          { id: 'n5', label: 'obesitas hebben' },
          { id: 'n6', label: 'suikerzieke' },
          { id: 'n7', label: 'klachten hebben' },
          { id: 'n8', label: 'minder' },
        ],
        options: [
          { value: 'a', label: 'a. helemaal niet' },
          { value: 'b', label: 'b. niet stil zitten' },
          { value: 'c', label: 'c. dat kan je lezen in het onderzoek' },
          { value: 'd', label: 'd. daar word je ziek van' },
          { value: 'e', label: 'e. meer' },
          { value: 'f', label: 'f. prima voelen' },
          { value: 'g', label: 'g. diabetes' },
          { value: 'h', label: 'h. een ongezond gewicht hebben' },
        ],
      },
    ],
  },

  // ── 5. Schrijf A1 ─────────────────────────────────────────────────────────
  {
    id: 'schrijf_a1',
    title: 'Schrijfexamen A1',
    pointsPerQuestion: 1,
    questions: [
      {
        type: 'writing_sentences',
        instruction: 'Geef antwoord op de vraag: Wat heb je gisteren gedaan? Gebruik het perfectum en de woorden tussen haakjes ( ). Alle werkwoorden zijn regelmatige werkwoorden. Maak hele zinnen.',
        example: 'Voorbeeld: (wedstrijdje – spelen) → Ik heb een wedstrijdje gespeeld.',
        prompts: [
          { id: 's1_1', prompt: '(de hele dag – werken)', expectedParticiple: 'gewerkt' },
          { id: 's1_2', prompt: '(Nederlands – leren)', expectedParticiple: 'geleerd' },
          { id: 's1_3', prompt: '(afspraak – maken – buurvrouw)', expectedParticiple: 'gemaakt' },
          { id: 's1_4', prompt: '(op het strand – wandelen – de hond)', expectedParticiple: 'gewandeld' },
        ],
      },
      {
        type: 'writing_free',
        id: 's1_free',
        instruction: 'Wat heb jij gisteren gedaan? Vertel over je dag. Schrijf minimaal 4 zinnen. Gebruik het perfectum.',
        minSentences: 4,
      },
    ],
  },

  // ── 6. Schrijf A2 ─────────────────────────────────────────────────────────
  {
    id: 'schrijf_a2',
    title: 'Schrijfexamen A2',
    pointsPerQuestion: 1,
    questions: [
      {
        type: 'writing_email',
        id: 's2_email',
        scenario: 'U volgt een opleiding. U hebt morgen een afspraak met Amber, een andere student. U kunt niet en wilt een andere afspraak maken. U schrijft daarom een e-mail aan Amber.',
        bulletPoints: [
          'Schrijf dat u de afspraak wilt verzetten.',
          'Schrijf waarom u dat wilt. Bedenk zelf waarom.',
          'Stel een nieuwe datum voor.',
        ],
        lengthInstruction: 'Schrijf de e-mail in 5–10 zinnen. Schrijf in hele zinnen.',
        emailTemplate: { to: 'amberdegroot@mail.nl', subject: 'Afspraak' },
      },
    ],
  },
]

// ── Answer keys (server-side only — never sent to client) ─────────────────────

export const ANSWER_KEYS: Record<string, string> = {
  // Luister A1
  la1_1: 'B', la1_2: 'C', la1_3: 'B', la1_4: 'A', la1_5: 'A', la1_6: 'B',
  // Luister A2
  la2_1: 'B', la2_2: 'B', la2_3: 'C', la2_4: 'A', la2_5: 'B', la2_6: 'C',
  // Lees A1 — oefening 1
  la1_q1: 'C', la1_q2: 'C', la1_q3: 'B', la1_q4: 'A', la1_q5: 'B', la1_q6: 'B',
  // Lees A1 — oefening 2 (matching: item id → correct option value)
  m1: 'e', m2: 'c', m3: 'f', m4: 'a', m5: 'b', m6: 'd',
  // Lees A2 — oefening 1
  la2_q1: 'C', la2_q2: 'C', la2_q3: 'C', la2_q4: 'A', la2_q5: 'A',
  // Lees A2 — oefening 2 (matching)
  n1: 'd', n2: 'c', n3: 'b', n4: 'a', n5: 'h', n6: 'g', n7: 'f', n8: 'e',
}

export const MAX_SCORES: Record<string, number> = {
  luister_a1: 6,
  luister_a2: 6,
  lees_a1: 12,  // 6 MC + 6 matching
  lees_a2: 13,  // 5 MC + 8 matching
  schrijf_a1: 8, // 4 sentences + 4 free writing
  schrijf_a2: 5,
}

export const TOTAL_MAX_SCORE = Object.values(MAX_SCORES).reduce((a, b) => a + b, 0) // 50
