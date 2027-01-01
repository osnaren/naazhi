// Tanglish spellings and the pieces of words the patterns below match.
// cspell:ignore bdas indru innaikku jath marunaal muhurth murtham prave tamizh agam ithi
// cspell:ignore ukku nesday rsday sday urday tirupati
import { OBSERVATORY_CITIES, addDays, type Locale } from '@naazhi/core';

export type CalendarIntent =
  | 'nalla-neram'
  | 'rahu-kalam'
  | 'daily-summary'
  | 'next-observance'
  | 'dasa-workbench'
  | 'jathagam'
  | 'porutham'
  | 'muhurtham'
  | 'naming'
  | 'kolam-guide'
  | 'live-sky'
  /** Nothing in the question is about the calendar. Say so instead of answering for today. */
  | 'unknown';

// cspell:disable
/** Festivals kept once a year, and how people write them. Each comes before the fast it shares a name with. */
const FESTIVALS = [
  ['vaikunta-ekadasi', /vaikun[dt]h?a\s*ekadas[h]?i|sorga\s*vaasal|வைகுண்ட\s*ஏகாதசி|சொர்க்க\s*வாசல்/],
  ['mahashivaratri', /shivar[ai]a?t?h?ri|sivarat?h?ri|சிவராத்திரி/],
  ['krishna-jayanthi', /krishna\s*jaya?nth?i|gokulashtami|janmashtami|கிருஷ்ண\s*ஜெயந்தி|கோகுலாஷ்டமி/],
  [
    'vinayagar-chaturthi',
    /(?:vinaya[gk]a[r]?|pillaiyar|ganesh?a?)\s*cha[tv]h?urth?i|(?:விநாயகர்|பிள்ளையார்)\s*சதுர்த்தி/,
  ],
  ['ayudha-pooja', /(?:ayudha|ayutha|saraswath?i)\s*p(?:oo|u)ja|(?:ஆயுத|சரஸ்வதி)\s*பூஜை/],
  ['vijayadasami', /vijaya\s*da[s]h?ami|dussehra|விஜயதசமி/],
  ['deepavali', /d(?:ee|i)pavali|diwali|தீபாவளி/],
  ['thai-poosam', /thai\s*p(?:oo|u)sam|தைப்\s*பூச/],
  ['panguni-uthiram', /panguni\s*uth?iram|பங்குனி\s*உத்திர/],
  ['karthigai-deepam', /karth?i[gk]ai\s*deepam|maha\s*deepam|கார்த்திகை\s*தீப/],
] as const;
// cspell:enable

export type FestivalQueryId = (typeof FESTIVALS)[number][0];
export type ObservanceQueryId = 'ekadasi' | 'pradosham' | 'amavasai' | 'pournami' | FestivalQueryId;

export const isFestivalQuery = (id: ObservanceQueryId): id is FestivalQueryId =>
  FESTIVALS.some(([festival]) => festival === id);

export interface RoutedQuery {
  readonly intent: CalendarIntent;
  readonly locale: Locale;
  readonly cityId: string | null;
  /** A place the question names that Naazhi has no readings for. Never answer for another city. */
  readonly unknownPlace: string | null;
  /** Offset in days from today when relative wording ("tomorrow", "நாளை") is detected. */
  readonly dayOffset: number;
  /** The civil date the question names, as YYYY-MM-DD. */
  readonly explicitDate: string | null;
  /** The question names a date that does not exist, such as 30 February. */
  readonly invalidDate: boolean;
  /** The fast, moon day or festival the question asks the date of. */
  readonly observanceId: ObservanceQueryId | null;
  /** Deep-link route on naazhi.now corresponding to this intent. */
  readonly route: string;
}

const CITY_ALIASES: Readonly<Record<string, readonly string[]>> = {
  chennai: ['chennai', 'madras', 'சென்னை', 'மெட்ராஸ்'],
  madurai: ['madurai', 'மதுரை'],
  thanjavur: ['thanjavur', 'tanjore', 'தஞ்சாவூர்', 'தஞ்சை'],
  kumbakonam: ['kumbakonam', 'கும்பகோணம்'],
  coimbatore: ['coimbatore', 'kovai', 'கோயம்புத்தூர்', 'கோவை'],
  trichy: ['tiruchirappalli', 'trichy', 'tiruchi', 'திருச்சிராப்பள்ளி', 'திருச்சி'],
  salem: ['salem', 'சேலம்'],
  erode: ['erode', 'ஈரோடு'],
  tiruppur: ['tiruppur', 'tirupur', 'திருப்பூர்'],
  tirunelveli: ['tirunelveli', 'nellai', 'திருநெல்வேலி', 'நெல்லை'],
  thoothukudi: ['thoothukudi', 'tuticorin', 'தூத்துக்குடி'],
  nagercoil: ['nagercoil', 'kanyakumari', 'நாகர்கோவில்', 'கன்னியாகுமரி'],
  vellore: ['vellore', 'வேலூர்'],
  kanchipuram: ['kanchipuram', 'kanchi', 'காஞ்சிபுரம்'],
  tiruvannamalai: ['tiruvannamalai', 'arunachala', 'திருவண்ணாமலை'],
  dindigul: ['dindigul', 'திண்டுக்கல்'],
  karur: ['karur', 'கரூர்'],
  chidambaram: ['chidambaram', 'சிதம்பரம்'],
  cuddalore: ['cuddalore', 'கடலூர்'],
  nagapattinam: ['nagapattinam', 'நாகப்பட்டினம்'],
  karaikudi: ['karaikudi', 'chettinad', 'காரைக்குடி'],
  hosur: ['hosur', 'ஓசூர்'],
  rameswaram: ['rameswaram', 'இராமேஸ்வரம்'],
  puducherry: ['puducherry', 'pondicherry', 'pondy', 'புதுச்சேரி', 'பாண்டி'],
  bengaluru: ['bengaluru', 'bangalore', 'பெங்களூரு'],
  mumbai: ['mumbai', 'bombay', 'மும்பை'],
  'new-delhi': ['new delhi', 'delhi', 'தில்லி'],
  hyderabad: ['hyderabad', 'ஹைதராபாத்'],
  kochi: ['kochi', 'cochin', 'கொச்சி'],
  jaffna: ['jaffna', 'yazhpanam', 'யாழ்ப்பாணம்'],
  colombo: ['colombo', 'கொழும்பு'],
  singapore: ['singapore', 'சிங்கப்பூர்'],
  'kuala-lumpur': ['kuala lumpur', 'kl', 'malaysia', 'கோலாலம்பூர்', 'மலேசியா'],
  dubai: ['dubai', 'uae', 'துபாய்'],
  doha: ['doha', 'qatar', 'தோஹா'],
  london: ['london', 'லண்டன்'],
  paris: ['paris', 'பாரிஸ்'],
  zurich: ['zurich', 'சூரிச்'],
  toronto: ['toronto', 'டொராண்டோ'],
  'new-york': ['new york', 'newyork', 'nyc', 'நியூயார்க்'],
  'san-francisco': ['san francisco', 'bay area', 'sf', 'சான் பிரான்சிஸ்கோ'],
  dallas: ['dallas', 'டல்லாஸ்'],
  sydney: ['sydney', 'சிட்னி'],
  melbourne: ['melbourne', 'மெல்போர்ன்'],
};

const TAMIL = /[\u0B80-\u0BFF]/;

/**
 * A pattern that finds a whole word, never letters inside another one ("weekly" is not "kl").
 * Tamil endings change the last letter of a name: சேலம் → சேலத்தில், ஈரோடு → ஈரோட்டில்.
 */
function wordPattern(term: string): RegExp {
  if (!TAMIL.test(term)) return new RegExp(`\\b${term}(?:la|le|il|yil|kku|ukku)?\\b`);
  const stems = [term.replace(/்$/, '')];
  if (term.endsWith('ம்')) stems.push(`${term.slice(0, -2)}த்த`);
  if (term.endsWith('டு')) stems.push(`${term.slice(0, -1)}்ட`);
  return new RegExp(`(?<![\\u0B80-\\u0BFF])(?:${stems.join('|')})`);
}

const CITY_PATTERNS = Object.entries(CITY_ALIASES)
  .filter(([id]) => OBSERVATORY_CITIES.some((c) => c.id === id))
  .flatMap(([id, terms]) =>
    terms.map((term) => ({ id, length: term.length, at: wordPattern(term) })),
  )
  // The longest name first, so "New Delhi" is not read as another "new".
  .sort((a, b) => b.length - a.length);

const MONTHS: readonly (readonly string[])[] = [
  ['january', 'jan', 'ஜனவரி'],
  ['february', 'feb', 'பிப்ரவரி'],
  ['march', 'mar', 'மார்ச்'],
  ['april', 'apr', 'ஏப்ரல்'],
  ['may', 'மே'],
  ['june', 'jun', 'ஜூன்'],
  ['july', 'jul', 'ஜூலை'],
  ['august', 'aug', 'ஆகஸ்ட்'],
  ['september', 'sept', 'sep', 'செப்டம்பர்'],
  ['october', 'oct', 'அக்டோபர்'],
  ['november', 'nov', 'நவம்பர்'],
  ['december', 'dec', 'டிசம்பர்'],
];
const MONTH_WORDS = MONTHS.flat().join('|');
const WEEKDAYS = [
  /\bsun(?:day)?\b|ஞாயிற்றுக்கிழமை/,
  /\bmon(?:day)?\b|திங்கட்கிழமை|திங்கள்கிழமை/,
  /\btue(?:s|sday)?\b|செவ்வாய்க்கிழமை/,
  /\bwed(?:nesday)?\b|புதன்கிழமை/,
  /\bthu(?:rs|rsday)?\b|வியாழக்கிழமை/,
  /\bfri(?:day)?\b|வெள்ளிக்கிழமை/,
  /\bsat(?:urday)?\b|சனிக்கிழமை/,
] as const;

const iso = (y: number, m: number, d: number): string | null => {
  const date = new Date(Date.UTC(y, m - 1, d));
  const text = `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? text : null;
};

/** A day and month without a year is the next one to come. */
function nextOccurrence(m: number, d: number, today: string): string | null {
  const year = Number(today.slice(0, 4));
  const candidates = [0, 1, 2, 3, 4].map((add) => iso(year + add, m, d));
  return candidates.find((c) => c !== null && c >= today) ?? null;
}

/**
 * Reads a written date. Day comes before month, as Tamil Nadu writes it.
 * Undefined means the question has no date. Null means it has one that does not exist.
 */
function readDate(q: string, today: string): string | null | undefined {
  const plain = q.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (plain) return iso(Number(plain[1]), Number(plain[2]), Number(plain[3]));
  const numeric = q.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\b/);
  if (numeric) return iso(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]));

  const month = (word: string) => MONTHS.findIndex((names) => names.includes(word)) + 1;
  const edge = '(?![a-z])';
  const dayFirst = q.match(
    new RegExp(
      `(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?(${MONTH_WORDS})${edge},?\\s*(\\d{4})?`,
    ),
  );
  const monthFirst = q.match(
    new RegExp(`(?<![a-z])(${MONTH_WORDS})\\s*(\\d{1,2})(?!\\d)(?:st|nd|rd|th)?,?\\s*(\\d{4})?`),
  );
  const [d, m, y] = dayFirst
    ? [dayFirst[1], dayFirst[2], dayFirst[3]]
    : monthFirst
      ? [monthFirst[2], monthFirst[1], monthFirst[3]]
      : [];
  if (d && m) {
    return y ? iso(Number(y), month(m), Number(d)) : nextOccurrence(month(m), Number(d), today);
  }

  const weekday = WEEKDAYS.findIndex((pattern) => pattern.test(q));
  if (weekday < 0) return undefined;
  const ahead = (weekday - new Date(`${today}T00:00:00Z`).getUTCDay() + 7) % 7;
  return addDays(today, ahead);
}

/** Words that can follow "in" or "for" without naming a place. */
const NOT_A_PLACE = new RegExp(
  `^(?:${MONTH_WORDS}|the|a|an|my|me|our|this|that|next|last|today|tomorrow|yesterday|tonight|now|general|tamil|tamizh|english|calendar|morning|evening|night|week|month|year|wedding|marriage|baby|new|full|good|nalla|rahu|ekadasi|ekadashi|pradosham|amavasai|amavasya|pournami|purnima|pongal|sunday|monday|tuesday|wednesday|thursday|friday|saturday|which|what|all|each|every|ist|india|tamilnadu)$`,
);

function findUnknownPlace(q: string): string | null {
  for (const match of q.matchAll(/\b(?:in|at|near|for)\s+([a-z]{3,})/g)) {
    const word = match[1]!;
    if (!NOT_A_PLACE.test(word)) return word;
  }
  return null;
}

/** Today on this device. The caller passes the chosen city's day when it knows the city. */
function deviceToday(): string {
  const now = new Date();
  return iso(now.getFullYear(), now.getMonth() + 1, now.getDate())!;
}

/**
 * Deterministic Tamil / Tanglish / English query router.
 * Runs 100% locally in <1 ms with zero external network or LLM calls.
 */
export function routeCalendarQuery(
  input: string,
  defaultLocale: Locale = 'en',
  today: string = deviceToday(),
): RoutedQuery {
  const q = input.trim().toLowerCase();
  const locale: Locale = TAMIL.test(q) ? 'ta' : defaultLocale;

  const [festival, festivalWords] = FESTIVALS.find(([, pattern]) => pattern.test(q)) ?? [null, ''];

  const cityId = CITY_PATTERNS.find(({ at }) => at.test(q))?.id ?? null;
  // In "good time for Deepavali" the festival is not a place.
  const unknownPlace = cityId ? null : findUnknownPlace(q.replace(festivalWords, ' '));

  const written = readDate(q, today);
  // "Deepavali 2028" asks for the one in that year, which is searched for from its first day.
  const year = festival && written === undefined ? /\b20\d\d\b/.exec(q)?.[0] : undefined;
  const explicitDate = written ?? (year ? `${year}-01-01` : null);
  const invalidDate = written === null;
  let dayOffset = 0;
  if (/day after tomorrow|naalai\s*marunaal|நாளை\s*மறுநாள்|நாளை\s*மறுதினம்/.test(q)) dayOffset = 2;
  else if (/tomorrow|naalai|nalai|நாளை/.test(q)) dayOffset = 1;
  else if (/yesterday|netru|nethu|நேற்று/.test(q)) dayOffset = -1;

  let observanceId: RoutedQuery['observanceId'] = festival;
  if (festival) {
    // A festival's own name wins over the fast or the moon day inside it.
  } else if (/ekadasi|ekadashi|ஏகாதசி/.test(q)) observanceId = 'ekadasi';
  else if (/pradosham|pradosh|பிரதோஷ/.test(q)) observanceId = 'pradosham';
  else if (/amavasai|amavasya|new moon|அமாவாசை/.test(q)) observanceId = 'amavasai';
  else if (/pournami|purnima|full moon|பௌர்ணமி|பவுர்ணமி/.test(q)) observanceId = 'pournami';

  const tools: readonly (readonly [CalendarIntent, string, RegExp])[] = [
    [
      'muhurtham',
      '/muhurtham',
      /muhurth?[ao]?m|murtham|wedding|marriage|gr[ih]+a\s*prave|முகூர்த்த|முஹூர்த்த|திருமண|கல்யாண|கிரகப்பிரவேச/,
    ],
    ['porutham', '/porutham', /porutham|horoscope match|பொருத்த/],
    ['naming', '/naming', /baby name|naming|பெயர் சூட்ட|பெயர் வை|குழந்தைப் பெயர்/],
    ['jathagam', '/jathagam', /jath?agam|horoscope|birth chart|ஜாதக/],
    [
      'dasa-workbench',
      '/dasa',
      /\bdas(?:a|ha|ai)\b|bhukti|bukthi|antharam|\b120[\s-]*year|120\s*(?:ஆண்டு|வருட)|தசை|தசா|புக்தி|அந்தரம்/,
    ],
    ['kolam-guide', '/kolam', /kolam|\bpulli\b|கோல(?:ம்|த்)|புள்ளி/],
    [
      'live-sky',
      '/sky',
      /peyarchi|\beclipses?\b|\bsky\b|\bplanets?\b|\bgrahas?\b|பெயர்ச்சி|கிரகண|வான(?:ம்|த்)/,
    ],
  ];

  let intent: CalendarIntent = 'unknown';
  let route = `/${locale}`;
  const tool = tools.find(([, , pattern]) => pattern.test(q));
  if (tool) {
    intent = tool[0];
    route = `/${locale}${tool[1]}`;
  } else if (observanceId) {
    intent = 'next-observance';
    route = `/${locale}/calendar`;
  } else if (/rahu|ராகு/.test(q)) {
    intent = 'rahu-kalam';
  } else if (/nalla\s*n[ea]+ram|good\s*time|நல்ல\s*நேர/.test(q)) {
    intent = 'nalla-neram';
  } else if (
    cityId ||
    explicitDate ||
    dayOffset !== 0 ||
    /\btoday\b|indru|innaikku|calendar|panchang|th?ithi|nakshatra|\bstar\b|sunrise|sunset|yamagandam|kuligai|இன்று|இன்றைய|இன்னைக்கு|நாட்காட்டி|பஞ்சாங்க|திதி|நட்சத்திர|சூரிய|எமகண்ட|குளிகை/.test(
      q,
    )
  ) {
    intent = 'daily-summary';
  }

  return {
    intent,
    locale,
    cityId,
    unknownPlace,
    dayOffset,
    explicitDate,
    invalidDate,
    observanceId,
    route,
  };
}
