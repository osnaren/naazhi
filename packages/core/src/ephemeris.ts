// cspell:words dpsi elon
/**
 * Local TypeScript Solar & Lunar Ephemeris and Complete Tamil Panchangam Engine.
 *
 * Uses Astronomy Engine for geocentric ecliptic positions of date and
 * Lahiri (Chitrapaksha) Ayanamsa so Naazhi computes real Thirukanitham daily Panchangams
 * completely locally with zero third-party APIs or AGPL dependencies:
 *  - Estimated Tamil Solar Date + 60-Year Tamil Samvatsara Year
 *  - All 5 Limbs (Thithi & Paksham, Nakshatram, Yogam, Karanam, Vaaram) with transition times
 *  - Nokku Naal (Mel / Keel / Sama Nokku) & Chandrashtamam
 *  - Sunrise Lagnam (Sidereal Ascendant)
 *  - Gowri Panchangam (Day 8 + Night 8 segments)
 *  - Soolam & Parigaram, Abhijit Muhurtham, independent IST household tables
 *  - 12-Rasi Chandra Bala (daily Moon transit summary) & 7-Day Panchangam generator
 */
import { festivalsOn } from './festivals';
import { householdTimes, type HouseholdTimes } from './household';
import {
  pradoshamEvening,
  detectSpecialObservances,
  monthlyFasts,
  type PRADOSHAM_RULE,
  type ObservationWindow,
} from './observances';
import {
  Body,
  Ecliptic,
  EclipticGeoMoon,
  GeoVector,
  MakeTime,
  SunPosition,
  e_tilt,
} from 'astronomy-engine';
import {
  NAKSHATRA_IDS,
  RASI_IDS,
  siderealQuarterIndex,
  type GrahaId,
  type NakshatraId,
  type RasiId,
} from './ids';
import type { Localized } from './locales';
import { localDay, addDays, solarEvents, CHENNAI_COORDS, type GeoCoords } from './naazhigai';
import {
  DAYLIGHT_RULE,
  daylightKalams,
  divideDaylight,
  zoneFor,
  TAMIL_MONTHS,
  type TamilMonthInfo,
  type TimeWindow,
  type WeekdayKalamReading,
} from './panchangam';

const DEG = Math.PI / 180;
const DAY_MS = 86_400_000;

export function mod360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Astronomical Julian Day (UTC) for any JavaScript Date. */
export function julianDay(date: Date): number {
  return date.getTime() / DAY_MS + 2440587.5;
}

// Days since J2000 UT. Astronomy Engine handles dynamical time internally.
function astroTime(jd: number) {
  return MakeTime(jd - 2451545);
}

/** Mean Lahiri offset. The J2000 reference excludes nutation (see solar-review.md). */
export function lahiriAyanamsa(jd: number): number {
  const t = (jd - 2451545) / 36525;
  return 23.85709235 + (5029.0966 * t + 1.11161 * t * t) / 3600;
}

// True ecliptic positions require the same nutation in the origin of longitude.
// Keep the mean node and GMST-based ascendant on the mean offset.
function apparentLahiri(jd: number): number {
  return lahiriAyanamsa(jd) + e_tilt(astroTime(jd)).dpsi / 3600;
}

export function tropicalSunLongitude(jd: number): number {
  return SunPosition(astroTime(jd)).elon;
}

export function tropicalMoonLongitude(jd: number): number {
  return EclipticGeoMoon(astroTime(jd)).lon;
}

export function siderealSunLongitude(date: Date): number {
  const jd = julianDay(date);
  return mod360(tropicalSunLongitude(jd) - apparentLahiri(jd));
}

export function siderealMoonLongitude(date: Date): number {
  const jd = julianDay(date);
  return mod360(tropicalMoonLongitude(jd) - apparentLahiri(jd));
}

/** Live rising sidereal Rasi (Lagnam / Ascendant) for a date & observer coordinates. */
export function computeSiderealLagnam(date: Date, coords: GeoCoords): RasiId {
  return RASI_IDS[Math.floor(siderealAscendantLongitude(date, coords) / 30) % 12]!;
}

export function siderealAscendantLongitude(date: Date, coords: GeoCoords): number {
  const jd = julianDay(date);
  const t = (jd - 2451545.0) / 36525;
  const gmst = mod360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t);
  const lstRad = mod360(gmst + coords.lon) * DEG;
  const epsRad = (23.439291 - 0.0130042 * t) * DEG;
  const latRad = coords.lat * DEG;
  const y = Math.cos(lstRad);
  const x = -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad));
  const ascTropical = mod360(Math.atan2(y, x) / DEG);
  const ascSidereal = mod360(ascTropical - lahiriAyanamsa(jd));
  return ascSidereal;
}

/** All 60 Tamil Samvatsara Year names (1987 = Prabhava .. 2046 = Akshaya). */
export const TAMIL_60_YEARS: readonly Localized[] = [
  { en: 'Prabhava', ta: 'பிரபவ' },
  { en: 'Vibhava', ta: 'விபவ' },
  { en: 'Sukla', ta: 'சுக்ல' },
  { en: 'Pramodhoota', ta: 'பிரமோதூத' },
  { en: 'Prajothpatti', ta: 'பிரஜோத்பத்தி' },
  { en: 'Aangirasa', ta: 'ஆங்கீரச' },
  { en: 'Srimukha', ta: 'ஸ்ரீமுக' },
  { en: 'Bhava', ta: 'பவ' },
  { en: 'Yuva', ta: 'யுவ' },
  { en: 'Dhatu', ta: 'தாது' },
  { en: 'Eeswara', ta: 'ஈஸ்வர' },
  { en: 'Vehudhanya', ta: 'வெகுதானிய' },
  { en: 'Pramathi', ta: 'பிரமாதி' },
  { en: 'Vikrama', ta: 'விக்ரம' },
  { en: 'Vishu', ta: 'விஷு' },
  { en: 'Chitrabhanu', ta: 'சித்ரபானு' },
  { en: 'Subhanu', ta: 'சுபானு' },
  { en: 'Tharana', ta: 'தாரண' },
  { en: 'Parthiba', ta: 'பார்த்திப' },
  { en: 'Viya', ta: 'விய' },
  { en: 'Sarvajith', ta: 'சர்வஜித்' },
  { en: 'Sarvadhari', ta: 'சர்வதாரி' },
  { en: 'Virodhi', ta: 'விரோதி' },
  { en: 'Vikrithi', ta: 'விக்ருதி' },
  { en: 'Kara', ta: 'கர' },
  { en: 'Nandana', ta: 'நந்தன' },
  { en: 'Vijaya', ta: 'விஜய' },
  { en: 'Jaya', ta: 'ஜய' },
  { en: 'Manmatha', ta: 'மன்மத' },
  { en: 'Dhunmukhi', ta: 'துன்முகி' },
  { en: 'Hevilambi', ta: 'ஹேவிளம்பி' },
  { en: 'Vilambi', ta: 'விளம்பி' },
  { en: 'Vikari', ta: 'விகாரி' },
  { en: 'Sarvari', ta: 'சார்வரி' },
  { en: 'Plava', ta: 'பிலவ' },
  { en: 'Subhakrith', ta: 'சுபகிருது' },
  { en: 'Sobhakrith', ta: 'சோபகிருது' },
  { en: 'Krodhi', ta: 'குரோதி' },
  { en: 'Viswavasu', ta: 'விஸ்வாவசு' },
  { en: 'Parabhava', ta: 'பராபவ' },
  { en: 'Plavanga', ta: 'பிலவங்க' },
  { en: 'Keelaka', ta: 'கீலக' },
  { en: 'Saumya', ta: 'சௌமிய' },
  { en: 'Sadharana', ta: 'சாதாரண' },
  { en: 'Virodhikrith', ta: 'விரோதிகிருது' },
  { en: 'Paridhabi', ta: 'பரிதாபி' },
  { en: 'Pramadicha', ta: 'பிரமாதீச' },
  { en: 'Ananda', ta: 'ஆனந்த' },
  { en: 'Rakshasa', ta: 'ராட்சச' },
  { en: 'Nala', ta: 'நள' },
  { en: 'Pingala', ta: 'பிங்கள' },
  { en: 'Kalayukthi', ta: 'காளயுக்தி' },
  { en: 'Siddharthi', ta: 'சித்தார்த்தி' },
  { en: 'Raudri', ta: 'ரௌத்ரி' },
  { en: 'Durmathi', ta: 'துன்மதி' },
  { en: 'Dundubhi', ta: 'துந்துபி' },
  { en: 'Rudhirodhgari', ta: 'ருத்ரோத்காரி' },
  { en: 'Raktakshi', ta: 'ரக்தாட்சி' },
  { en: 'Krodhana', ta: 'குரோதன' },
  { en: 'Akshaya', ta: 'அட்சய' },
];

/** The names every page uses. The content package checks that its own stay the same. */
export const NAKSHATRA_NAMES: Readonly<Record<NakshatraId, Localized>> = {
  aswini: { en: 'Aswini', ta: 'அஸ்வினி' },
  bharani: { en: 'Bharani', ta: 'பரணி' },
  karthigai: { en: 'Karthigai', ta: 'கார்த்திகை' },
  rohini: { en: 'Rohini', ta: 'ரோகிணி' },
  mirugasirisham: { en: 'Mirugasirisham', ta: 'மிருகசீரிடம்' },
  thiruvathirai: { en: 'Thiruvathirai', ta: 'திருவாதிரை' },
  punarpoosam: { en: 'Punarpoosam', ta: 'புனர்பூசம்' },
  poosam: { en: 'Poosam', ta: 'பூசம்' },
  ayilyam: { en: 'Ayilyam', ta: 'ஆயில்யம்' },
  magam: { en: 'Magam', ta: 'மகம்' },
  pooram: { en: 'Pooram', ta: 'பூரம்' },
  uthiram: { en: 'Uthiram', ta: 'உத்திரம்' },
  hastham: { en: 'Hastham', ta: 'அஸ்தம்' },
  chithirai: { en: 'Chithirai', ta: 'சித்திரை' },
  swathi: { en: 'Swathi', ta: 'சுவாதி' },
  visakam: { en: 'Visakam', ta: 'விசாகம்' },
  anusham: { en: 'Anusham', ta: 'அனுஷம்' },
  kettai: { en: 'Kettai', ta: 'கேட்டை' },
  moolam: { en: 'Moolam', ta: 'மூலம்' },
  pooradam: { en: 'Pooradam', ta: 'பூராடம்' },
  uthiradam: { en: 'Uthiradam', ta: 'உத்திராடம்' },
  thiruvonam: { en: 'Thiruvonam', ta: 'திருவோணம்' },
  avittam: { en: 'Avittam', ta: 'அவிட்டம்' },
  sadhayam: { en: 'Sadhayam', ta: 'சதயம்' },
  poorattathi: { en: 'Poorattathi', ta: 'பூரட்டாதி' },
  uthirattathi: { en: 'Uthirattathi', ta: 'உத்திரட்டாதி' },
  revathi: { en: 'Revathi', ta: 'ரேவதி' },
};

export const THITHI_NAMES: readonly Localized[] = [
  { en: 'Prathamai', ta: 'பிரதமை' },
  { en: 'Dwithiyai', ta: 'துவிதியை' },
  { en: 'Thirithiyai', ta: 'திருதியை' },
  { en: 'Chathurthi', ta: 'சதுர்த்தி' },
  { en: 'Panchami', ta: 'பஞ்சமி' },
  { en: 'Sashti', ta: 'சஷ்டி' },
  { en: 'Sapthami', ta: 'சப்தமி' },
  { en: 'Ashtami', ta: 'அஷ்டமி' },
  { en: 'Navami', ta: 'நவமி' },
  { en: 'Dasami', ta: 'தசமி' },
  { en: 'Ekadasi', ta: 'ஏகாதசி' },
  { en: 'Dwadasi', ta: 'துவாதசி' },
  { en: 'Trayodasi', ta: 'திரயோதசி' },
  { en: 'Chathurdasi', ta: 'சதுர்த்தசி' },
  { en: 'Pournami', ta: 'பௌர்ணமி' },
  { en: 'Prathamai', ta: 'பிரதமை' },
  { en: 'Dwithiyai', ta: 'துவிதியை' },
  { en: 'Thirithiyai', ta: 'திருதியை' },
  { en: 'Chathurthi', ta: 'சதுர்த்தி' },
  { en: 'Panchami', ta: 'பஞ்சமி' },
  { en: 'Sashti', ta: 'சஷ்டி' },
  { en: 'Sapthami', ta: 'சப்தமி' },
  { en: 'Ashtami', ta: 'அஷ்டமி' },
  { en: 'Navami', ta: 'நவமி' },
  { en: 'Dasami', ta: 'தசமி' },
  { en: 'Ekadasi', ta: 'ஏகாதசி' },
  { en: 'Dwadasi', ta: 'துவாதசி' },
  { en: 'Trayodasi', ta: 'திரயோதசி' },
  { en: 'Chathurdasi', ta: 'சதுர்த்தசி' },
  { en: 'Amavasai', ta: 'அமாவாசை' },
];

export const YOGAM_NAMES: readonly Localized[] = [
  { en: 'Vishkambam', ta: 'விஷ்கம்பம்' },
  { en: 'Preethi', ta: 'பிரீதி' },
  { en: 'Ayushman', ta: 'ஆயுஷ்மான்' },
  { en: 'Sowbagyam', ta: 'சௌபாக்கியம்' },
  { en: 'Sobanam', ta: 'சோபனம்' },
  { en: 'Athigandam', ta: 'அதிகண்டம்' },
  { en: 'Sukarmam', ta: 'சுகர்மம்' },
  { en: 'Dhruthi', ta: 'திருதி' },
  { en: 'Soolam', ta: 'சூலம்' },
  { en: 'Gandam', ta: 'கண்டம்' },
  { en: 'Viruthi', ta: 'விருத்தி' },
  { en: 'Dhruvam', ta: 'துருவம்' },
  { en: 'Vyakatham', ta: 'வியாகாதம்' },
  { en: 'Harshanam', ta: 'ஹர்ஷணம்' },
  { en: 'Vajram', ta: 'வஜ்ரம்' },
  { en: 'Siddhi', ta: 'சித்தி' },
  { en: 'Vyathipatham', ta: 'வியதீபாதம்' },
  { en: 'Variyan', ta: 'வரியான்' },
  { en: 'Parigam', ta: 'பரிகம்' },
  { en: 'Sivam', ta: 'சிவம்' },
  { en: 'Siddham', ta: 'சித்தம்' },
  { en: 'Sadhyam', ta: 'சாத்தியம்' },
  { en: 'Subam', ta: 'சுபம்' },
  { en: 'Suklam', ta: 'சுக்லம்' },
  { en: 'Brahmam', ta: 'பிரம்மம்' },
  { en: 'Indram', ta: 'ஐந்திரம்' },
  { en: 'Vaidhrithi', ta: 'வைதிருதி' },
];

const MOVABLE_KARANAMS: readonly Localized[] = [
  { en: 'Bavam', ta: 'பவம்' },
  { en: 'Balavam', ta: 'பாலவம்' },
  { en: 'Kowlavam', ta: 'கௌலவம்' },
  { en: 'Thaithulai', ta: 'தைதுலை' },
  { en: 'Garasai', ta: 'கரசை' },
  { en: 'Vanisai', ta: 'வணிசை' },
  { en: 'Bathirai', ta: 'பத்திரை' },
];

export function karanamName(index0To59: number): Localized {
  const k = ((index0To59 % 60) + 60) % 60;
  if (k === 0) return { en: 'Kimstughnam', ta: 'கிம்ஸ்துக்னம்' };
  if (k === 57) return { en: 'Sakuni', ta: 'சகுனி' };
  if (k === 58) return { en: 'Chathushpadham', ta: 'சதுஷ்பாதம்' };
  if (k === 59) return { en: 'Nagavam', ta: 'நாகவம்' };
  return MOVABLE_KARANAMS[(k - 1) % 7]!;
}

/** Traditional weekday Soolam direction & Parigaram (Sun=0..Sat=6). */
export const WEEKDAY_SOOLAM: readonly {
  readonly direction: Localized;
  readonly parigaram: Localized;
}[] = [
  { direction: { en: 'West', ta: 'மேற்கு' }, parigaram: { en: 'Jaggery', ta: 'வெல்லம்' } },
  { direction: { en: 'East', ta: 'கிழக்கு' }, parigaram: { en: 'Curd', ta: 'தயிர்' } },
  { direction: { en: 'North', ta: 'வடக்கு' }, parigaram: { en: 'Milk', ta: 'பால்' } },
  { direction: { en: 'North', ta: 'வடக்கு' }, parigaram: { en: 'Milk', ta: 'பால்' } },
  { direction: { en: 'South', ta: 'தெற்கு' }, parigaram: { en: 'Sesame oil', ta: 'தைலம்' } },
  { direction: { en: 'West', ta: 'மேற்கு' }, parigaram: { en: 'Jaggery', ta: 'வெல்லம்' } },
  { direction: { en: 'East', ta: 'கிழக்கு' }, parigaram: { en: 'Curd', ta: 'தயிர்' } },
];

/** Gowri Panchangam 8-part cycle (good: uthi, amirtham, labam, dhanam, sugam; caution: rogam, soram, visham). */
export interface GowriSlot {
  readonly index: number;
  readonly name: Localized;
  readonly auspicious: boolean;
  readonly start: Date;
  readonly end: Date;
}

const GOWRI_CYCLE: readonly { readonly name: Localized; readonly auspicious: boolean }[] = [
  { name: { en: 'Uthi', ta: 'உத்தி' }, auspicious: true },
  { name: { en: 'Amirtham', ta: 'அமிர்தம்' }, auspicious: true },
  { name: { en: 'Rogam', ta: 'ரோகம்' }, auspicious: false },
  { name: { en: 'Labam', ta: 'லாபம்' }, auspicious: true },
  { name: { en: 'Dhanam', ta: 'தனம்' }, auspicious: true },
  { name: { en: 'Sugam', ta: 'சுகம்' }, auspicious: true },
  { name: { en: 'Soram', ta: 'சோரம்' }, auspicious: false },
  { name: { en: 'Visham', ta: 'விஷம்' }, auspicious: false },
];

export function computeGowriPanchangam(
  sunrise: Date,
  sunset: Date,
  weekday: number,
  nextSunrise: Date,
): { day: readonly GowriSlot[]; night: readonly GowriSlot[] } {
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6)
    throw new RangeError('Invalid weekday');

  // The selected table has seven recurring names and one separately placed Visham.
  // Encode the observed order, including distinct night positions. See daily-publisher-review.md.
  function slots(start: Date, end: Date, first: number, visham: number): GowriSlot[] {
    return divideDaylight(start, end).map(({ start, end, segment }) => {
      const offset = segment - 1 - (segment > visham ? 1 : 0);
      const label = segment === visham ? 7 : (first + offset) % 7;
      return { index: segment, ...GOWRI_CYCLE[label]!, start, end };
    });
  }
  return {
    day: slots(sunrise, sunset, weekday, DAYLIGHT_RULE.fields.rahuKalam.segments[weekday]!),
    night: slots(sunset, nextSunrise, (weekday + 4) % 7, DAYLIGHT_RULE.gowri.nightVisham[weekday]!),
  };
}

/** Nokku Naal classification by Nakshatram index (0 = Aswini .. 26 = Revathi). */
const MEL_NOKKU = new Set([3, 5, 7, 11, 20, 21, 22, 23, 25]); // Rohini, Thiruvathirai, Poosam, Uthiram, Uthiradam, Thiruvonam, Avittam, Sathayam, Uthirattathi
const KEEL_NOKKU = new Set([1, 2, 8, 9, 10, 15, 18, 19, 24]); // Bharani, Karthigai, Ayilyam, Magam, Pooram, Visagam, Moolam, Pooradam, Poorattathi

export const NOKKU_RULE = {
  id: 'nakshatra-direction-1',
  source: 'https://astrotamil.in/blog/mel-nokku-keel-nokku-naal/',
} as const;

export function nokkuDirectionForStar(nakshatraIndex: number): 'upward' | 'downward' | 'level' {
  if (
    !Number.isInteger(nakshatraIndex) ||
    nakshatraIndex < 0 ||
    nakshatraIndex >= NAKSHATRA_IDS.length
  ) {
    throw new RangeError('Invalid nakshatra index');
  }
  if (MEL_NOKKU.has(nakshatraIndex)) return 'upward';
  if (KEEL_NOKKU.has(nakshatraIndex)) return 'downward';
  return 'level';
}

export function nokkuNaalForStar(nakshatraIndex: number): Localized {
  const direction = nokkuDirectionForStar(nakshatraIndex);
  if (direction === 'upward') return { en: 'Mel Nokku Naal (Upward)', ta: 'மேல்நோக்கு நாள்' };
  if (direction === 'downward') return { en: 'Keel Nokku Naal (Downward)', ta: 'கீழ்நோக்கு நாள்' };
  return { en: 'Sama Nokku Naal (Level)', ta: 'சமநோக்கு நாள்' };
}

/** Direction at the requested instant, including an intraday change of star. */
export function nokkuAtTime(instant: Date) {
  if (!Number.isFinite(+instant)) throw new RangeError('Invalid instant');
  const index = starIndexAt(+instant);
  return {
    star: NAKSHATRA_IDS[index]!,
    direction: nokkuDirectionForStar(index),
    label: nokkuNaalForStar(index),
    rule: NOKKU_RULE.id,
  };
}

/** Respectful traditional 12-house Chandra Bala (Moon transit distance 1..12 from Janma Rasi). */
const CHANDRA_BALA_THEMES: readonly { readonly label: Localized; readonly caution?: boolean }[] = [
  { label: { en: 'Focus', ta: 'கவனம்' } }, // 1st (Janma Chandra)
  { label: { en: 'Patience', ta: 'பொறுமை' } }, // 2nd
  { label: { en: 'Victory', ta: 'வெற்றி' } }, // 3rd
  { label: { en: 'Calm', ta: 'அமைதி' } }, // 4th
  { label: { en: 'Clarity', ta: 'தெளிவு' } }, // 5th
  { label: { en: 'Gains', ta: 'ஆதாயம்' } }, // 6th
  { label: { en: 'Joy', ta: 'மகிழ்ச்சி' } }, // 7th
  { label: { en: 'Chandrashtamam', ta: 'சந்திராஷ்டமம்' }, caution: true }, // 8th
  { label: { en: 'Grace', ta: 'மேன்மை' } }, // 9th
  { label: { en: 'Progress', ta: 'முன்னேற்றம்' } }, // 10th
  { label: { en: 'Fulfilment', ta: 'சாதனை' } }, // 11th
  { label: { en: 'Rest', ta: 'ஓய்வு' } }, // 12th
];

/** Monotonic bisection to locate the exact transition timestamp within [startMs, endMs]. */
function findTransition(
  startMs: number,
  endMs: number,
  indexFn: (ms: number) => number,
  stepMs = 2 * 3_600_000,
): { endsAt: Date | null; nextIndex: number | null } {
  const startVal = indexFn(startMs);
  // Sample in 2-hour chunks so we catch even fast Karanam transitions cleanly
  let lo = startMs;
  let hi: number | null = null;
  for (let t = startMs + stepMs; lo < endMs; t += stepMs) {
    const sample = Math.min(t, endMs);
    if (indexFn(sample) !== startVal) {
      hi = sample;
      break;
    }
    lo = sample;
  }
  if (hi === null) return { endsAt: null, nextIndex: null };
  let right: number = hi;
  const targetNext = indexFn(right);
  for (let iter = 0; iter < 14; iter++) {
    const mid: number = (lo + right) / 2;
    if (indexFn(mid) === startVal) lo = mid;
    else right = mid;
  }
  return { endsAt: new Date(right), nextIndex: targetNext };
}

function elongation(ms: number) {
  const d = new Date(ms);
  return mod360(siderealMoonLongitude(d) - siderealSunLongitude(d));
}

export const thithiIndexAt = (ms: number) => Math.floor(elongation(ms) / 12) % 30;
export const starIndexAt = (ms: number) =>
  Math.floor(siderealMoonLongitude(new Date(ms)) / (360 / 27)) % 27;
const yogamIndexAt = (ms: number) => {
  const d = new Date(ms);
  return Math.floor(mod360(siderealSunLongitude(d) + siderealMoonLongitude(d)) / (360 / 27)) % 27;
};
const karanamIndexAt = (ms: number) => Math.floor(elongation(ms) / 6) % 60;

export interface LimbInterval {
  readonly index: number;
  readonly start: Date;
  readonly end: Date;
}

function limbIntervals(start: Date, end: Date, indexAt: (ms: number) => number, stepMs?: number) {
  const intervals: LimbInterval[] = [];
  for (let cursor = start; cursor < end;) {
    const { endsAt } = findTransition(+cursor, +end, indexAt, stepMs);
    // The legacy search can round down to the millisecond just before a boundary.
    const boundary =
      endsAt && indexAt(+endsAt) === indexAt(+cursor) ? new Date(+endsAt + 1) : endsAt;
    const until = boundary && boundary < end ? boundary : end;
    intervals.push({ index: indexAt(+cursor), start: cursor, end: until });
    cursor = until;
  }
  return intervals;
}

/** Full sunrise-to-sunrise timeline using the same sidereal indices as the daily reading. */
export function panchangamTimeline(
  civilDate: string,
  place: { readonly coords: GeoCoords; readonly timeZone: string },
) {
  const first = solarEvents(civilDate, place.coords, place.timeZone);
  if (!first) throw new SolarEventsUnavailableError(civilDate);
  const nextDay = addDays(civilDate, 1);
  const next = solarEvents(nextDay, place.coords, place.timeZone);
  if (!next) throw new SolarEventsUnavailableError(nextDay);
  const start = first.sunrise;
  const end = next.sunrise;
  return {
    civilDate,
    timeZone: place.timeZone,
    start,
    end,
    sunset: first.sunset,
    weekday: new Date(civilDate).getUTCDay(),
    thithi: limbIntervals(start, end, thithiIndexAt),
    nakshatram: limbIntervals(start, end, starIndexAt),
    yogam: limbIntervals(start, end, yogamIndexAt),
    karanam: limbIntervals(start, end, karanamIndexAt),
    moonRasi: limbIntervals(start, end, moonRasiIndexAt).map(({ index, ...interval }) => ({
      ...interval,
      rasi: RASI_IDS[index]!,
    })),
  };
}

function moonRasiIndexAt(ms: number) {
  return Math.floor(siderealMoonLongitude(new Date(ms)) / 30) % 12;
}

function validateLagnamRange(start: Date, end: Date, coords: GeoCoords) {
  if (!(end > start) || +end - +start > 48 * 3_600_000) {
    throw new RangeError('Expected a positive interval of at most 48 hours');
  }
  // The interval sampling below is scoped to these latitudes.
  if (!(Math.abs(coords.lat) <= 60 && Math.abs(coords.lon) <= 180)) {
    throw new RangeError('Lagnam timeline supports latitudes from 60° S to 60° N');
  }
}

/** Ascendant sign intervals in an explicit UTC range, using the same model as natal charts. */
export function lagnamTimeline(start: Date, end: Date, coords: GeoCoords) {
  validateLagnamRange(start, end, coords);
  const indexAt = (ms: number) =>
    Math.floor(siderealAscendantLongitude(new Date(ms), coords) / 30) % 12;
  return limbIntervals(start, end, indexAt, 10 * 60_000).map(({ index, ...interval }) => ({
    ...interval,
    rasi: RASI_IDS[index]!,
  }));
}

/** Ascendant intervals split at every 3°20′ crossing. */
export function lagnamNavamsaTimeline(start: Date, end: Date, coords: GeoCoords) {
  validateLagnamRange(start, end, coords);
  const indexAt = (ms: number) =>
    siderealQuarterIndex(siderealAscendantLongitude(new Date(ms), coords));
  return limbIntervals(start, end, indexAt, 60_000).map(({ index, ...interval }) => ({
    ...interval,
    rasi: RASI_IDS[Math.floor(index / 9)]!,
    navamsa: RASI_IDS[index % 12]!,
  }));
}

/** Local portions of the sunrise day when the Moon is eighth from the birth sign. */
export function chandrashtamamWindows(
  civilDate: string,
  place: { readonly coords: GeoCoords; readonly timeZone: string },
  birthRasi: RasiId,
) {
  const index = RASI_IDS.indexOf(birthRasi);
  if (index < 0) throw new RangeError('Unknown birth sign');
  const transitingRasi = RASI_IDS[(index + 7) % 12];
  return panchangamTimeline(civilDate, place).moonRasi.filter(
    (window) => window.rasi === transitingRasi,
  );
}

export interface CalendarConcordance {
  readonly year: number;
  readonly month: Localized;
  readonly day: number;
}

export interface HoraSlot {
  readonly index: number;
  readonly period: 'day' | 'night';
  readonly graha: GrahaId;
  readonly name: Localized;
  readonly start: Date;
  readonly end: Date;
  readonly quality: 'good' | 'neutral' | 'caution';
}

export interface SpecialObservance {
  readonly anchor?: 'moonrise' | 'midday' | 'daylight' | 'sunrise';
  readonly moonrise?: Date;
  readonly rule?: typeof PRADOSHAM_RULE.id;
  readonly overlap?: ObservationWindow | null;
  readonly reason?: 'between-evenings' | 'evening-overlap';
  readonly id: string;
  readonly name: Localized;
  readonly kind: 'vratham' | 'festival' | 'caution';
}

export interface DailyKural {
  readonly number: number;
  readonly chapter: Localized;
  readonly line1: string;
  readonly line2: string;
  readonly meaningEn: string;
}

export interface GrahaTransit {
  readonly graha: GrahaId;
  readonly rasi: RasiId;
  readonly longitude: number;
}

const SAKA_MONTHS: readonly Localized[] = [
  { en: 'Chaitra', ta: 'சைத்ரம்' },
  { en: 'Vaisakha', ta: 'வைசாகம்' },
  { en: 'Jyaishtha', ta: 'ஜ்யேஷ்டம்' },
  { en: 'Ashadha', ta: 'ஆஷாடம்' },
  { en: 'Sravana', ta: 'சிராவணம்' },
  { en: 'Bhadra', ta: 'பாத்ரபதம்' },
  { en: 'Asvina', ta: 'ஆஸ்வினம்' },
  { en: 'Kartika', ta: 'கார்த்திகம்' },
  { en: 'Agrahayana', ta: 'மார்கசீர்ஷம்' },
  { en: 'Pausha', ta: 'பௌஷம்' },
  { en: 'Magha', ta: 'மாகம்' },
  { en: 'Phalguna', ta: 'பால்குனம்' },
];

const HIJRI_MONTHS: readonly Localized[] = [
  { en: 'Muharram', ta: 'முஹர்ரம்' },
  { en: 'Safar', ta: 'ஸஃபர்' },
  { en: 'Rabi al-Awwal', ta: 'ரபியுல் அவ்வல்' },
  { en: 'Rabi al-Thani', ta: 'ரபியுல் ஆகிர்' },
  { en: 'Jumada al-Ula', ta: 'ஜமாதுல் அவ்வல்' },
  { en: 'Jumada al-Thani', ta: 'ஜமாதுல் ஆகிர்' },
  { en: 'Rajab', ta: 'ரஜப்' },
  { en: 'Shaban', ta: 'ஷஃபான்' },
  { en: 'Ramadan', ta: 'ரமலான்' },
  { en: 'Shawwal', ta: 'ஷவ்வால்' },
  { en: 'Dhul Qadah', ta: 'துல்கஅதா' },
  { en: 'Dhul Hijjah', ta: 'துல்ஹஜ்' },
];

function isGregorianLeap(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Exact Indian National Saka Calendar concordance for any Gregorian date. */
export function computeSakaDate(date: Date): CalendarConcordance {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth(); // 0..11
  const d = date.getUTCDate();
  const leap = isGregorianLeap(y);
  const chaitra1Day = leap ? 21 : 22;

  // Day of year (1-based)
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let doy = d;
  for (let i = 0; i < m; i++) doy += monthDays[i]!;

  const chaitra1Doy = 31 + (leap ? 29 : 28) + chaitra1Day;
  let sakaYear: number;
  let offset: number;

  if (doy >= chaitra1Doy) {
    sakaYear = y - 78;
    offset = doy - chaitra1Doy;
  } else {
    sakaYear = y - 79;
    const prevLeap = isGregorianLeap(y - 1);
    const prevYearLen = prevLeap ? 366 : 365;
    const prevChaitra1 = 31 + (prevLeap ? 29 : 28) + (prevLeap ? 21 : 22);
    offset = prevYearLen - prevChaitra1 + doy;
  }

  const chaitraLen = isGregorianLeap(sakaYear + 78) ? 31 : 30;
  const sakaLens = [chaitraLen, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30];
  let sm = 0;
  while (sm < 11 && offset >= sakaLens[sm]!) {
    offset -= sakaLens[sm]!;
    sm++;
  }
  return { year: sakaYear, month: SAKA_MONTHS[sm]!, day: offset + 1 };
}

/** Tabular Hijri (Islamic civil) calendar concordance for any Gregorian date. */
export function computeHijriDate(date: Date): CalendarConcordance {
  // Integer Julian day at noon of the civil date. The previous port
  // floored negative month quotients where integer truncation was needed.
  const jd = Math.floor(julianDay(date) + 0.5);
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hm = Math.floor((24 * l) / 709);
  const hd = l - Math.floor((709 * hm) / 24);
  const hy = 30 * n + j - 30;
  return {
    year: hy,
    month: HIJRI_MONTHS[Math.max(0, Math.min(11, hm - 1))]!,
    day: hd,
  };
}

/** Chaldean planetary Hora sequence (Sun → Ven → Mer → Moon → Sat → Jup → Mar). */
const HORA_ORDER: readonly {
  readonly graha: GrahaId;
  readonly name: Localized;
  readonly quality: 'good' | 'neutral' | 'caution';
}[] = [
  { graha: 'suriyan', name: { en: 'Surya Hora', ta: 'சூரிய ஓரை' }, quality: 'neutral' },
  { graha: 'sukran', name: { en: 'Sukra Hora', ta: 'சுக்கிர ஓரை' }, quality: 'good' },
  { graha: 'budhan', name: { en: 'Budha Hora', ta: 'புதன் ஓரை' }, quality: 'good' },
  { graha: 'chandran', name: { en: 'Chandra Hora', ta: 'சந்திர ஓரை' }, quality: 'good' },
  { graha: 'sani', name: { en: 'Sani Hora', ta: 'சனி ஓரை' }, quality: 'caution' },
  { graha: 'guru', name: { en: 'Guru Hora', ta: 'குரு ஓரை' }, quality: 'good' },
  { graha: 'sevvai', name: { en: 'Sevvai Hora', ta: 'செவ்வாய் ஓரை' }, quality: 'caution' },
];

/** Starting index in `HORA_ORDER` at local sunrise for weekday 0=Sun..6=Sat. */
const WEEKDAY_HORA_START: readonly number[] = [0, 3, 6, 2, 5, 1, 4];

/** Computes all 24 Planetary Horas (12 day + 12 night) from local sunrise & sunset. */
export function computePlanetaryHoras(
  sunrise: Date,
  sunset: Date,
  weekday: number,
  nextSunrise: Date,
): readonly HoraSlot[] {
  const dayLen = sunset.getTime() - sunrise.getTime();
  const nextSunriseMs = +nextSunrise;
  const nightLen = nextSunriseMs - sunset.getTime();
  const startIdx = WEEKDAY_HORA_START[weekday] ?? 0;

  const slots: HoraSlot[] = [];
  for (let i = 0; i < 24; i++) {
    const entry = HORA_ORDER[(startIdx + i) % 7]!;
    const isDay = i < 12;
    const base = isDay ? sunrise.getTime() : sunset.getTime();
    const step = (isDay ? dayLen : nightLen) / 12;
    const subIdx = isDay ? i : i - 12;
    slots.push({
      index: i,
      period: isDay ? 'day' : 'night',
      graha: entry.graha,
      name: entry.name,
      start: new Date(base + subIdx * step),
      end: new Date(base + (subIdx + 1) * step),
      quality: entry.quality,
    });
  }
  return slots;
}

/** Computes daily sidereal longitudes & Rasi placements for all 9 Navagrahas. */
export function computeDailyGrahaPositions(date: Date): readonly GrahaTransit[] {
  const jd = julianDay(date);
  const T = (jd - 2451545.0) / 36525;
  const ayan = lahiriAyanamsa(jd);
  const offset = apparentLahiri(jd);
  const geoSidereal = (body: Body) => mod360(Ecliptic(GeoVector(body, date, true)).elon - offset);

  const sunLon = siderealSunLongitude(date);
  const moonLon = siderealMoonLongitude(date);
  // Mean ascending lunar node (Rahu), retrograde ~19.34°/yr
  const rahuTrop = mod360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
  const rahuLon = mod360(rahuTrop - ayan);
  const kethuLon = mod360(rahuLon + 180);

  const raw: readonly (readonly [GrahaId, number])[] = [
    ['suriyan', sunLon],
    ['chandran', moonLon],
    ['sevvai', geoSidereal(Body.Mars)],
    ['budhan', geoSidereal(Body.Mercury)],
    ['guru', geoSidereal(Body.Jupiter)],
    ['sukran', geoSidereal(Body.Venus)],
    ['sani', geoSidereal(Body.Saturn)],
    ['rahu', rahuLon],
    ['kethu', kethuLon],
  ];

  return raw.map(([graha, longitude]) => ({
    graha,
    longitude,
    rasi: RASI_IDS[Math.floor(longitude / 30) % 12]!,
  }));
}

/** Curated timeless Tamil Thirukkural verses rotated deterministically each day of the year. */
const DAILY_KURALS: readonly DailyKural[] = [
  {
    number: 1,
    chapter: { en: 'Kadavul Vaazhthu', ta: 'கடவுள் வாழ்த்து' },
    line1: 'அகர முதல எழுத்தெல்லாம் ஆதி',
    line2: 'பகவன் முதற்றே உலகு.',
    meaningEn:
      'As the letter A is the first of all speech, the Eternal Source is the beginning of the cosmos.',
  },
  {
    number: 391,
    chapter: { en: 'Kalvi · Learning', ta: 'கல்வி' },
    line1: 'கற்க கசடறக் கற்பவை கற்றபின்',
    line2: 'நிற்க அதற்குத் தக.',
    meaningEn:
      'Learn deeply and cleanly what is worth knowing, and then live in harmony with what you have learned.',
  },
  {
    number: 484,
    chapter: { en: 'Kaalam Aridhal · Knowing Right Time', ta: 'காலம் அறிதல்' },
    line1: 'ஞாலம் கருதினும் கைகூடும் காலம்',
    line2: 'கருதி இடத்தாற் செயின்.',
    meaningEn:
      'Even the widest ambition comes into reach when undertaken at the right hour and right place.',
  },
  {
    number: 490,
    chapter: { en: 'Kaalam Aridhal · Knowing Right Time', ta: 'காலம் அறிதல்' },
    line1: 'கொக்கொக்க கூம்பும் பருவத்து மற்றதன்',
    line2: 'குத்தொக்க சீர்த்த இடத்து.',
    meaningEn:
      'Wait still as a heron while the moment ripens; act with quiet precision when the hour arrives.',
  },
  {
    number: 619,
    chapter: { en: 'Aalvinai Udaymai · Effort', ta: 'ஆள்வினையுடைமை' },
    line1: 'தெய்வத்தான் ஆகா தெனினும் முயற்சிதன்',
    line2: 'மெய்வருத்தக் கூலி தரும்.',
    meaningEn:
      'Even when fate seems reluctant, steady heartfelt effort always yields its own true reward.',
  },
  {
    number: 423,
    chapter: { en: 'Arivudaimai · Wisdom', ta: 'அறிவுடைமை' },
    line1: 'எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள்',
    line2: 'மெய்ப்பொருள் காண்ப தறிவு.',
    meaningEn:
      'Whatever words you hear from any source, true wisdom is discerning the real truth within them.',
  },
  {
    number: 118,
    chapter: { en: 'Naduvunilaimai · Equanimity', ta: 'நடுவுநிலைமை' },
    line1: 'சமன்செய்து சீர்தூக்குங் கோல்போல் அமைந்தொருபால்',
    line2: 'கோடாமை சான்றோர்க் கணி.',
    meaningEn:
      'Like a balanced scale that weighs evenly without leaning, impartial calm is the ornament of the wise.',
  },
  {
    number: 79,
    chapter: { en: 'Anbudaimai · Compassion', ta: 'அன்புடைமை' },
    line1: 'புறத்துறுப் பெல்லாம் எவன்செய்யும் யாக்கை',
    line2: 'அகத்துறுப் பன்பி லவர்க்கு.',
    meaningEn:
      'What can outward splendour accomplish if the inner sanctuary of the heart lacks kindness?',
  },
  {
    number: 996,
    chapter: { en: 'Panbudaimai · Grace', ta: 'பண்புடைமை' },
    line1: 'பண்புடையார்ப் பட்டுண்டு உலகம் அதுவின்றேல்',
    line2: 'மண்புக்கு மாய்வது மன்.',
    meaningEn:
      'The world endures because of people of quiet grace; without them it would return to dust.',
  },
  {
    number: 472,
    chapter: { en: 'Vali Aridhal · Knowing One’s Strength', ta: 'வலி அறிதல்' },
    line1: 'ஒல்வ தறிவது அறிந்ததன் கண்தங்கிச்',
    line2: 'செல்வார்க்குச் செல்லாதது இல்.',
    meaningEn:
      'For those who know what fits their nature and stay steady upon that path, nothing is unattainable.',
  },
  {
    number: 396,
    chapter: { en: 'Kalvi · Learning', ta: 'கல்வி' },
    line1: 'தொட்டனைத் தூறும் மணற்கேணி மாந்தர்க்குக்',
    line2: 'கற்றனைத் தூறும் அறிவு.',
    meaningEn:
      'As a spring in sandy earth wells up deeper the more you dig, wisdom flows in proportion to learning.',
  },
  {
    number: 666,
    chapter: { en: 'Vinaitthitpam · Steadfastness', ta: 'வினைத்திட்பம்' },
    line1: 'எண்ணிய எண்ணியாங் கெய்துப எண்ணியார்',
    line2: 'திண்ணிய ராகப் பெறின்.',
    meaningEn:
      'Those who hold a clear intention with quiet steadfastness attain what they set out to build.',
  },
];

export function dailyThirukkural(date: Date): DailyKural {
  const dayNum = Math.floor(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / DAY_MS,
  );
  const idx = ((dayNum % DAILY_KURALS.length) + DAILY_KURALS.length) % DAILY_KURALS.length;
  return DAILY_KURALS[idx]!;
}

export interface LimbReading {
  readonly index: number;
  readonly name: Localized;
  readonly endsAt: Date | null;
  readonly nextName: Localized | null;
}

export class SolarEventsUnavailableError extends RangeError {
  constructor(readonly civilDate: string) {
    super('Solar events unavailable');
    this.name = 'SolarEventsUnavailableError';
  }
}

export interface DailyPanchangam {
  readonly household: HouseholdTimes;
  readonly date: Date;
  readonly tamilYear: Localized;
  readonly tamilMonth: TamilMonthInfo;
  readonly tamilDay: number;
  readonly ayanam: Localized;
  readonly saka: CalendarConcordance;
  readonly hijri: CalendarConcordance;
  readonly paksham: Localized;
  readonly isWaxing: boolean;
  /** 0..1 lunar phase illumination angle (0=Amavasai, 0.5=Pournami, 1=Amavasai). */
  readonly lunarPhase: number;
  readonly thithi: LimbReading;
  readonly nakshatram: LimbReading & {
    readonly id: NakshatraId;
    readonly nextId: NakshatraId | null;
  };
  readonly yogam: LimbReading;
  readonly karanam: LimbReading;
  readonly nokkuNaal: Localized;
  readonly observances: readonly SpecialObservance[];
  readonly horas: readonly HoraSlot[];
  readonly grahaTransits: readonly GrahaTransit[];
  readonly kural: DailyKural;
  readonly moonRasi: RasiId;
  readonly chandrashtamaRasi: RasiId;
  readonly sunriseLagnam: RasiId;
  readonly kalams: WeekdayKalamReading;
  readonly civilDate: string;
  readonly timeZone: string;
  readonly abhijitMuhurtham: TimeWindow;
  readonly soolam: { readonly direction: Localized; readonly parigaram: Localized };
  readonly gowri: { readonly day: readonly GowriSlot[]; readonly night: readonly GowriSlot[] };
  readonly chandraBala: readonly {
    readonly rasi: RasiId;
    readonly houseFromMoon: number;
    readonly theme: Localized;
    readonly isChandrashtamam: boolean;
  }[];
}

/**
 * Computes the complete Thirukanitham Tamil Daily Panchangam for any Date and city coordinates.
 */
export function computeDailyPanchangam(
  instant: Date | string,
  coords: GeoCoords = CHENNAI_COORDS,
  _legacyWeekday?: number,
  timeZone = zoneFor(coords),
): DailyPanchangam {
  const civilDate = typeof instant === 'string' ? addDays(instant, 0) : localDay(instant, timeZone);
  const date = new Date(civilDate);
  function events(day: string) {
    const result = solarEvents(day, coords, timeZone);
    if (!result) throw new SolarEventsUnavailableError(day);
    return result;
  }
  const { sunrise, sunset } = events(civilDate);
  const tomorrow = events(addDays(civilDate, 1));
  const nextSunrise = tomorrow.sunrise;
  const startMs = sunrise.getTime();
  const endMs = +nextSunrise;

  // 1. Estimated Tamil Solar Month, Day #, and 60-Year Samvatsara Name
  // Tamil Nadu Sankranti rule: if Surya enters a rasi before local sunset, that day
  // counts as Day 1 of the new Tamil month (evaluated at local sunset).

  const sunAtSunset = siderealSunLongitude(sunset);
  const sunRasiIdx = Math.floor(sunAtSunset / 30) % 12;
  const tamilMonth = TAMIL_MONTHS[sunRasiIdx]!;

  // Count days since Surya entered this sidereal rasi (using local sunset rule)
  // Solar longitude advances monotonically over this interval and a sign lasts
  // less than 33 days. Find the first preceding sunset in the previous sign.
  let same = 0,
    different = 33;
  while (different - same > 1) {
    const back = Math.floor((same + different) / 2);
    const prevSun = siderealSunLongitude(events(addDays(civilDate, -back)).sunset);
    if (Math.floor(prevSun / 30) === sunRasiIdx) same = back;
    else different = back;
  }
  const tamilDay = different;
  const sunAtSunrise = siderealSunLongitude(sunrise);

  // Binary search the first sunset in Mesha or later in the first half
  // of the civil year. January is still in the previous zodiac cycle.
  const gregYear = date.getUTCFullYear();
  let lo = 0,
    hi = 181;
  const jan = gregYear + '-01-01';
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (siderealSunLongitude(events(addDays(jan, mid)).sunset) < 180) hi = mid;
    else lo = mid;
  }
  const tamilStartGregYear = civilDate < addDays(jan, hi) ? gregYear - 1 : gregYear;
  const samvatsaraIdx = (((tamilStartGregYear - 1987) % 60) + 60) % 60;
  const tamilYear = TAMIL_60_YEARS[samvatsaraIdx]!;

  // 2. Five Limbs (evaluated at local sunrise + first transitions through the next sunrise)
  const tIdx = thithiIndexAt(startMs);
  const tTrans = findTransition(startMs, endMs, thithiIndexAt);
  const sIdx = starIndexAt(startMs);
  const sTrans = findTransition(startMs, endMs, starIndexAt);
  const yIdx = yogamIndexAt(startMs);
  const yTrans = findTransition(startMs, endMs, yogamIndexAt);
  const kIdx = karanamIndexAt(startMs);
  const kTrans = findTransition(startMs, endMs, karanamIndexAt);

  const isWaxing = tIdx < 15;
  const paksham: Localized = isWaxing
    ? { en: 'Valarpirai (Waxing)', ta: 'வளர்பிறை' }
    : { en: 'Theipirai (Waning)', ta: 'தேய்பிறை' };

  const moonAtSunrise = siderealMoonLongitude(sunrise);
  const lunarPhase = mod360(moonAtSunrise - sunAtSunrise) / 360;
  const moonRasiIdx = Math.floor(moonAtSunrise / 30) % 12;
  const moonRasi = RASI_IDS[moonRasiIdx]!;
  // Chandrashtamam occurs for people whose Janma Rasi sees the Moon in their 8th house (i.e. Janma = moonRasi - 7)
  const chandrashtamaIdx = (moonRasiIdx + 5) % 12;
  const chandrashtamaRasi = RASI_IDS[chandrashtamaIdx]!;

  // 3. Weekday Kalams, Gowri Panchangam, Soolam, Abhijit Muhurtham & Chandra Bala
  const kalams = daylightKalams(sunrise, sunset, date.getUTCDay());
  const weekday = kalams.weekday;
  const gowri = computeGowriPanchangam(sunrise, sunset, weekday, nextSunrise);
  const solarNoonMs = (sunrise.getTime() + sunset.getTime()) / 2;
  const halfAbhijitMs = (sunset.getTime() - sunrise.getTime()) / 30; // 1/15th of daylight centered on solar noon
  const abhijitMuhurtham: TimeWindow = {
    start: new Date(solarNoonMs - halfAbhijitMs),
    end: new Date(solarNoonMs + halfAbhijitMs),
    segment: 4,
  };

  const chandraBala = RASI_IDS.map((rasi, rIdx) => {
    const house = ((moonRasiIdx - rIdx + 12) % 12) + 1;
    const entry = CHANDRA_BALA_THEMES[house - 1]!;
    return {
      rasi,
      houseFromMoon: house,
      theme: entry.label,
      isChandrashtamam: Boolean(entry.caution),
    };
  });

  // Ayanam: Thai(9), Maasi(10), Panguni(11), Chithirai(0), Vaikasi(1), Aani(2) = Uttarayanam
  const isUttarayanam = sunRasiIdx >= 9 || sunRasiIdx <= 2;
  const ayanam: Localized = isUttarayanam
    ? { en: 'Uttarayanam (Northward Sun)', ta: 'உத்தராயணம்' }
    : { en: 'Dakshinayanam (Southward Sun)', ta: 'தட்சிணாயனம்' };

  const saka = computeSakaDate(date);
  const hijri = computeHijriDate(date);
  const horas = computePlanetaryHoras(sunrise, sunset, weekday, nextSunrise);
  const evening = pradoshamEvening((offset) => {
    if (offset === 0) return { start: sunset, end: nextSunrise };
    if (offset === -1) {
      const prior = solarEvents(addDays(civilDate, -1), coords, timeZone);
      return prior ? { start: prior.sunset, end: sunrise } : null;
    }

    const after = solarEvents(addDays(civilDate, 2), coords, timeZone);
    return after ? { start: tomorrow.sunset, end: after.sunrise } : null;
  }, thithiIndexAt);
  const fasts = monthlyFasts(
    { sunrise, sunset },
    tomorrow,
    () => solarEvents(addDays(civilDate, -1), coords, timeZone),
    () => solarEvents(addDays(civilDate, 2), coords, timeZone),
    coords,
    thithiIndexAt,
  );
  const observances = [
    ...festivalsOn({
      day: (offset) => {
        if (offset === 0) return { sunrise, sunset };
        return offset === 1 ? tomorrow : solarEvents(addDays(civilDate, offset), coords, timeZone);
      },
      tamilMonth: sunRasiIdx,
      waxingEkadasi: isWaxing && fasts.some((fast) => fast.id === 'ekadasi'),
      thithiAt: thithiIndexAt,
      starAt: starIndexAt,
    }),
    ...detectSpecialObservances(
      evening,
      fasts,
      {
        yesterday: () => {
          const prior = solarEvents(addDays(civilDate, -1), coords, timeZone);
          return prior ? thithiIndexAt(+prior.sunrise) : null;
        },
        today: tIdx,
        tomorrow: thithiIndexAt(endMs),
      },
      sIdx,
      sunRasiIdx,
      tamilDay,
    ),
  ];
  const grahaTransits = computeDailyGrahaPositions(sunrise);
  const kural = dailyThirukkural(date);

  return {
    date: sunrise,
    civilDate,
    timeZone,
    tamilYear,
    tamilMonth,
    tamilDay,
    ayanam,
    saka,
    hijri,
    paksham,
    isWaxing,
    lunarPhase,
    thithi: {
      index: tIdx,
      name: THITHI_NAMES[tIdx]!,
      endsAt: tTrans.endsAt,
      nextName: tTrans.nextIndex !== null ? THITHI_NAMES[tTrans.nextIndex]! : null,
    },
    nakshatram: {
      index: sIdx,
      id: NAKSHATRA_IDS[sIdx]!,
      name: NAKSHATRA_NAMES[NAKSHATRA_IDS[sIdx]!],
      endsAt: sTrans.endsAt,
      nextId: sTrans.nextIndex !== null ? NAKSHATRA_IDS[sTrans.nextIndex]! : null,
      nextName:
        sTrans.nextIndex !== null ? NAKSHATRA_NAMES[NAKSHATRA_IDS[sTrans.nextIndex]!] : null,
    },
    yogam: {
      index: yIdx,
      name: YOGAM_NAMES[yIdx]!,
      endsAt: yTrans.endsAt,
      nextName: yTrans.nextIndex !== null ? YOGAM_NAMES[yTrans.nextIndex]! : null,
    },
    karanam: {
      index: kIdx,
      name: karanamName(kIdx),
      endsAt: kTrans.endsAt,
      nextName: kTrans.nextIndex !== null ? karanamName(kTrans.nextIndex) : null,
    },
    nokkuNaal: nokkuNaalForStar(sIdx),
    observances,
    horas,
    grahaTransits,
    kural,
    moonRasi,
    chandrashtamaRasi,
    sunriseLagnam: computeSiderealLagnam(sunrise, coords),
    kalams,
    household: householdTimes(civilDate, timeZone),

    abhijitMuhurtham,
    soolam: WEEKDAY_SOOLAM[weekday]!,
    gowri,
    chandraBala,
  };
}

/** Computes a 7-day Panchangam forecast starting from `startDate`. */
export function computeSevenDayPanchangam(
  startDate: Date | string,
  coords: GeoCoords = CHENNAI_COORDS,
  _legacyWeekday?: number,
  timeZone = zoneFor(coords),
): readonly DailyPanchangam[] {
  const day = typeof startDate === 'string' ? startDate : localDay(startDate, timeZone);
  return Array.from({ length: 7 }, (_, i) =>
    computeDailyPanchangam(addDays(day, i), coords, undefined, timeZone),
  );
}

/** Compatibility helper. Resolve through the same local sunset as the daily sheet. */
export function approximateTamilMonth(
  instant: Date,
  coords: GeoCoords = CHENNAI_COORDS,
  timeZone = zoneFor(coords),
) {
  return computeDailyPanchangam(instant, coords, undefined, timeZone).tamilMonth;
}

/** Only implemented traditions belong here. Never resolve an unknown rule to the default. */
export const CALENDAR_METHODS = {
  [DAYLIGHT_RULE.id]: {
    rule: DAYLIGHT_RULE,
    day: computeDailyPanchangam,
    week: computeSevenDayPanchangam,
  },
} as const;
