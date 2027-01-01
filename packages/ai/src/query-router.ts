import { OBSERVATORY_CITIES, type Locale } from '@naazhi/core';

export type CalendarIntent =
  | 'nalla-neram'
  | 'rahu-kalam'
  | 'daily-summary'
  | 'next-observance'
  | 'dasa-workbench'
  | 'kolam-guide'
  | 'live-sky';

export interface RoutedQuery {
  readonly intent: CalendarIntent;
  readonly locale: Locale;
  readonly cityId: string | null;
  /** Offset in days from today when relative wording ("tomorrow", "நாளை") is detected. */
  readonly dayOffset: number;
  /** Explicit ISO date if present in the question. */
  readonly explicitDate: string | null;
  /** Named observance if the user asked "next Ekadasi / Pradosham / Amavasai / Pournami". */
  readonly observanceId: 'ekadasi' | 'pradosham' | 'amavasai' | 'pournami' | null;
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
  'new-delhi': ['delhi', 'new delhi', 'தில்லி'],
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

/**
 * Deterministic Tamil / Tanglish / English query router.
 * Runs 100% locally in <1 ms with zero external network or LLM calls.
 */
export function routeCalendarQuery(input: string, defaultLocale: Locale = 'en'): RoutedQuery {
  const raw = input.trim();
  const q = raw.toLowerCase();
  const hasTamil = /[\u0B80-\u0BFF]/.test(raw);
  const locale: Locale = hasTamil ? 'ta' : defaultLocale;

  // Match city aliases
  let cityId: string | null = null;
  for (const [id, terms] of Object.entries(CITY_ALIASES)) {
    if (OBSERVATORY_CITIES.some((c) => c.id === id) && terms.some((t) => q.includes(t))) {
      cityId = id;
      break;
    }
  }

  // Match explicit ISO date or relative day words
  const isoMatch = raw.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  const explicitDate = isoMatch?.[1] ?? null;
  let dayOffset = 0;
  if (/tomorrow|naalai|nalai|நாளை/.test(q)) dayOffset = 1;
  else if (/yesterday|netru|nethu|நேற்று/.test(q)) dayOffset = -1;

  // Detect observance lookups
  let observanceId: RoutedQuery['observanceId'] = null;
  if (/ekadasi|ekadashi|ஏகாதசி/.test(q)) observanceId = 'ekadasi';
  else if (/pradosham|pradosh|பிரதோஷம்/.test(q)) observanceId = 'pradosham';
  else if (/amavasai|amavasya|new moon|அமாவாசை/.test(q)) observanceId = 'amavasai';
  else if (/pournami|purnima|full moon|பௌர்ணமி/.test(q)) observanceId = 'pournami';

  // Route primary intent
  let intent: CalendarIntent = 'daily-summary';
  let route = `/${locale}`;
  if (/dasa|dasha|bhukti|bukthi|antharam|120|தசை|தசா|புக்தி|அந்தரம்/.test(q)) {
    intent = 'dasa-workbench';
    route = `/${locale}/dasa`;
  } else if (/kolam|pulli|கோலம்|புள்ளி/.test(q)) {
    intent = 'kolam-guide';
    route = `/${locale}/kolam`;
  } else if (/peyarchi|eclipse|sky|planet|graha|பெயர்ச்சி|கிரகணம்|வானம்/.test(q)) {
    intent = 'live-sky';
    route = `/${locale}/sky`;
  } else if (observanceId) {
    intent = 'next-observance';
    route = `/${locale}/calendar`;
  } else if (/rahu|ராகு/.test(q)) {
    intent = 'rahu-kalam';
    route = `/${locale}`;
  } else if (/nalla\s*neram|good\s*time|நல்ல\s*நேரம்/.test(q)) {
    intent = 'nalla-neram';
    route = `/${locale}`;
  }

  return { intent, locale, cityId, dayOffset, explicitDate, observanceId, route };
}
