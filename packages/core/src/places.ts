import type { Localized } from './locales';
import type { GeoCoords } from './naazhigai';
import { OBSERVATORY_CITIES } from './panchangam';

/** A town a person may have been born in. */
export interface BirthPlace {
  readonly id: string;
  readonly name: Localized;
  /** District, state or country, for towns that share a name. */
  readonly within: Localized;
  readonly coords: GeoCoords;
  readonly timeZone: string;
}

const TN = { en: 'Tamil Nadu', ta: 'தமிழ்நாடு' };
const LK = { en: 'Sri Lanka', ta: 'இலங்கை' };
const PY = { en: 'Puducherry', ta: 'புதுச்சேரி' };
const KL = { en: 'Kerala', ta: 'கேரளா' };
const KA = { en: 'Karnataka', ta: 'கர்நாடகா' };
const AP = { en: 'Andhra Pradesh', ta: 'ஆந்திரப் பிரதேசம்' };
const IN = { en: 'India', ta: 'இந்தியா' };
const MY = { en: 'Malaysia', ta: 'மலேசியா' };
const UAE = { en: 'UAE', ta: 'ஐக்கிய அரபு அமீரகம்' };
const US = { en: 'USA', ta: 'அமெரிக்கா' };
const UK = { en: 'UK', ta: 'இங்கிலாந்து' };
const CA = { en: 'Canada', ta: 'கனடா' };
const AU = { en: 'Australia', ta: 'ஆஸ்திரேலியா' };
const IST = 'Asia/Kolkata';

type Row = readonly [id: string, en: string, ta: string, lat: number, lon: number];
/** A town the calendar already knows keeps the coordinates it has there. */
const known = new Map(OBSERVATORY_CITIES.map((c) => [c.id, c.coords]));
const rows = (within: Localized, timeZone: string, list: readonly Row[]): BirthPlace[] =>
  list.map(([id, en, ta, lat, lon]) => ({
    id,
    name: { en, ta },
    within,
    coords: known.get(id) ?? { lat, lon },
    timeZone,
  }));
const far = (within: Localized, timeZone: string, ...row: Row): BirthPlace =>
  rows(within, timeZone, [row])[0]!;

/**
 * Towns to choose from when entering a birth. Coordinates are town centres to two places, which
 * moves a rising sign by less than a quarter of a minute of time.
 */
export const BIRTH_PLACES: readonly BirthPlace[] = [
  ...rows(TN, IST, [
    ['chennai', 'Chennai', 'சென்னை', 13.08, 80.27],
    ['madurai', 'Madurai', 'மதுரை', 9.93, 78.12],
    ['coimbatore', 'Coimbatore', 'கோயம்புத்தூர்', 11.02, 76.96],
    ['trichy', 'Tiruchirappalli', 'திருச்சிராப்பள்ளி', 10.79, 78.7],
    ['srirangam', 'Srirangam', 'ஸ்ரீரங்கம்', 10.86, 78.69],
    ['salem', 'Salem', 'சேலம்', 11.66, 78.15],
    ['tirunelveli', 'Tirunelveli', 'திருநெல்வேலி', 8.71, 77.76],
    ['erode', 'Erode', 'ஈரோடு', 11.34, 77.72],
    ['vellore', 'Vellore', 'வேலூர்', 12.92, 79.13],
    ['thoothukudi', 'Thoothukudi', 'தூத்துக்குடி', 8.76, 78.13],
    ['thanjavur', 'Thanjavur', 'தஞ்சாவூர்', 10.79, 79.14],
    ['dindigul', 'Dindigul', 'திண்டுக்கல்', 10.36, 77.98],
    ['tiruppur', 'Tiruppur', 'திருப்பூர்', 11.11, 77.34],
    ['nagercoil', 'Nagercoil', 'நாகர்கோவில்', 8.18, 77.43],
    ['kanyakumari', 'Kanyakumari', 'கன்னியாகுமரி', 8.09, 77.55],
    ['kumbakonam', 'Kumbakonam', 'கும்பகோணம்', 10.96, 79.38],
    ['kanchipuram', 'Kanchipuram', 'காஞ்சிபுரம்', 12.83, 79.7],
    ['tiruvannamalai', 'Tiruvannamalai', 'திருவண்ணாமலை', 12.23, 79.07],
    ['cuddalore', 'Cuddalore', 'கடலூர்', 11.75, 79.77],
    ['chidambaram', 'Chidambaram', 'சிதம்பரம்', 11.4, 79.69],
    ['karur', 'Karur', 'கரூர்', 10.96, 78.08],
    ['namakkal', 'Namakkal', 'நாமக்கல்', 11.22, 78.17],
    ['dharmapuri', 'Dharmapuri', 'தருமபுரி', 12.13, 78.16],
    ['krishnagiri', 'Krishnagiri', 'கிருஷ்ணகிரி', 12.52, 78.21],
    ['hosur', 'Hosur', 'ஓசூர்', 12.74, 77.83],
    ['pudukkottai', 'Pudukkottai', 'புதுக்கோட்டை', 10.38, 78.82],
    ['sivaganga', 'Sivaganga', 'சிவகங்கை', 9.85, 78.48],
    ['karaikudi', 'Karaikudi', 'காரைக்குடி', 10.07, 78.78],
    ['ramanathapuram', 'Ramanathapuram', 'இராமநாதபுரம்', 9.37, 78.83],
    ['rameswaram', 'Rameswaram', 'இராமேஸ்வரம்', 9.29, 79.31],
    ['virudhunagar', 'Virudhunagar', 'விருதுநகர்', 9.58, 77.96],
    ['sivakasi', 'Sivakasi', 'சிவகாசி', 9.45, 77.8],
    ['rajapalayam', 'Rajapalayam', 'இராஜபாளையம்', 9.45, 77.55],
    ['theni', 'Theni', 'தேனி', 10.01, 77.48],
    ['tenkasi', 'Tenkasi', 'தென்காசி', 8.96, 77.31],
    ['kovilpatti', 'Kovilpatti', 'கோவில்பட்டி', 9.17, 77.87],
    ['nagapattinam', 'Nagapattinam', 'நாகப்பட்டினம்', 10.77, 79.84],
    ['mayiladuthurai', 'Mayiladuthurai', 'மயிலாடுதுறை', 11.1, 79.65],
    ['tiruvarur', 'Tiruvarur', 'திருவாரூர்', 10.77, 79.64],
    ['ariyalur', 'Ariyalur', 'அரியலூர்', 11.14, 79.08],
    ['perambalur', 'Perambalur', 'பெரம்பலூர்', 11.23, 78.88],
    ['viluppuram', 'Viluppuram', 'விழுப்புரம்', 11.94, 79.49],
    ['kallakurichi', 'Kallakurichi', 'கள்ளக்குறிச்சி', 11.74, 78.96],
    ['chengalpattu', 'Chengalpattu', 'செங்கல்பட்டு', 12.69, 79.98],
    ['tiruvallur', 'Tiruvallur', 'திருவள்ளூர்', 13.14, 79.91],
    ['tirupathur', 'Tirupathur', 'திருப்பத்தூர்', 12.49, 78.57],
    ['ranipet', 'Ranipet', 'இராணிப்பேட்டை', 12.93, 79.33],
    ['ooty', 'Udhagamandalam', 'உதகமண்டலம்', 11.41, 76.7],
    ['pollachi', 'Pollachi', 'பொள்ளாச்சி', 10.66, 77.01],
    ['palani', 'Palani', 'பழனி', 10.45, 77.52],
    ['tiruchendur', 'Tiruchendur', 'திருச்செந்தூர்', 8.5, 78.12],
    ['pattukkottai', 'Pattukkottai', 'பட்டுக்கோட்டை', 10.42, 79.32],
    ['mettur', 'Mettur', 'மேட்டூர்', 11.79, 77.8],
    ['gobichettipalayam', 'Gobichettipalayam', 'கோபிசெட்டிபாளையம்', 11.45, 77.44],
  ]),
  ...rows(PY, IST, [
    ['puducherry', 'Puducherry', 'புதுச்சேரி', 11.94, 79.81],
    ['karaikal', 'Karaikal', 'காரைக்கால்', 10.93, 79.84],
  ]),
  ...rows(KL, IST, [
    ['thiruvananthapuram', 'Thiruvananthapuram', 'திருவனந்தபுரம்', 8.52, 76.94],
    ['kochi', 'Kochi', 'கொச்சி', 9.97, 76.28],
    ['palakkad', 'Palakkad', 'பாலக்காடு', 10.78, 76.65],
    ['kozhikode', 'Kozhikode', 'கோழிக்கோடு', 11.25, 75.78],
    ['munnar', 'Munnar', 'மூணாறு', 10.09, 77.06],
  ]),
  ...rows(KA, IST, [
    ['bengaluru', 'Bengaluru', 'பெங்களூரு', 12.97, 77.59],
    ['mysuru', 'Mysuru', 'மைசூரு', 12.3, 76.64],
    ['kgf', 'Kolar Gold Fields', 'கோலார் தங்கவயல்', 12.96, 78.27],
  ]),
  ...rows(AP, IST, [
    ['tirupati', 'Tirupati', 'திருப்பதி', 13.63, 79.42],
    ['chittoor', 'Chittoor', 'சித்தூர்', 13.22, 79.1],
    ['visakhapatnam', 'Visakhapatnam', 'விசாகப்பட்டினம்', 17.69, 83.22],
    ['vijayawada', 'Vijayawada', 'விஜயவாடா', 16.51, 80.65],
  ]),
  ...rows(IN, IST, [
    ['hyderabad', 'Hyderabad', 'ஹைதராபாத்', 17.39, 78.49],
    ['mumbai', 'Mumbai', 'மும்பை', 19.08, 72.88],
    ['pune', 'Pune', 'புனே', 18.52, 73.86],
    ['new-delhi', 'New Delhi', 'புது தில்லி', 28.61, 77.21],
    ['kolkata', 'Kolkata', 'கொல்கத்தா', 22.57, 88.36],
    ['ahmedabad', 'Ahmedabad', 'அகமதாபாத்', 23.02, 72.57],
    ['jaipur', 'Jaipur', 'ஜெய்ப்பூர்', 26.91, 75.79],
    ['bhopal', 'Bhopal', 'போபால்', 23.26, 77.41],
    ['nagpur', 'Nagpur', 'நாக்பூர்', 21.15, 79.09],
    ['jamshedpur', 'Jamshedpur', 'ஜாம்ஷெட்பூர்', 22.8, 86.2],
    ['bhubaneswar', 'Bhubaneswar', 'புவனேஸ்வர்', 20.3, 85.82],
    ['varanasi', 'Varanasi', 'வாரணாசி', 25.32, 82.97],
    ['port-blair', 'Port Blair', 'போர்ட் பிளேர்', 11.62, 92.73],
  ]),
  ...rows(LK, 'Asia/Colombo', [
    ['colombo', 'Colombo', 'கொழும்பு', 6.93, 79.86],
    ['jaffna', 'Jaffna', 'யாழ்ப்பாணம்', 9.66, 80.02],
    ['trincomalee', 'Trincomalee', 'திருகோணமலை', 8.57, 81.23],
    ['batticaloa', 'Batticaloa', 'மட்டக்களப்பு', 7.72, 81.7],
    ['vavuniya', 'Vavuniya', 'வவுனியா', 8.75, 80.5],
    ['kandy', 'Kandy', 'கண்டி', 7.29, 80.63],
    ['nuwara-eliya', 'Nuwara Eliya', 'நுவரெலியா', 6.97, 80.77],
  ]),
  ...rows(MY, 'Asia/Kuala_Lumpur', [
    ['kuala-lumpur', 'Kuala Lumpur', 'கோலாலம்பூர்', 3.14, 101.69],
    ['penang', 'Penang', 'பினாங்கு', 5.41, 100.33],
    ['ipoh', 'Ipoh', 'ஈப்போ', 4.6, 101.08],
    ['johor-bahru', 'Johor Bahru', 'ஜொகூர் பாரு', 1.49, 103.74],
    ['klang', 'Klang', 'கிள்ளான்', 3.04, 101.45],
  ]),
  far(
    { en: 'Singapore', ta: 'சிங்கப்பூர்' },
    'Asia/Singapore',
    'singapore',
    'Singapore',
    'சிங்கப்பூர்',
    1.35,
    103.82,
  ),
  ...rows(UAE, 'Asia/Dubai', [
    ['dubai', 'Dubai', 'துபாய்', 25.2, 55.27],
    ['abu-dhabi', 'Abu Dhabi', 'அபுதாபி', 24.45, 54.38],
  ]),
  far({ en: 'Oman', ta: 'ஓமான்' }, 'Asia/Muscat', 'muscat', 'Muscat', 'மஸ்கட்', 23.59, 58.41),
  far({ en: 'Qatar', ta: 'கத்தார்' }, 'Asia/Qatar', 'doha', 'Doha', 'தோஹா', 25.29, 51.53),
  far({ en: 'Kuwait', ta: 'குவைத்' }, 'Asia/Kuwait', 'kuwait', 'Kuwait City', 'குவைத்', 29.38, 47.99),
  far(
    { en: 'Saudi Arabia', ta: 'சவூதி அரேபியா' },
    'Asia/Riyadh',
    'riyadh',
    'Riyadh',
    'ரியாத்',
    24.71,
    46.68,
  ),
  far({ en: 'Myanmar', ta: 'மியான்மர்' }, 'Asia/Yangon', 'yangon', 'Yangon', 'யாங்கோன்', 16.84, 96.17),
  far(
    { en: 'Mauritius', ta: 'மொரிசியசு' },
    'Indian/Mauritius',
    'port-louis',
    'Port Louis',
    'போர்ட் லூயிஸ்',
    -20.16,
    57.5,
  ),
  far(
    { en: 'South Africa', ta: 'தென்னாப்பிரிக்கா' },
    'Africa/Johannesburg',
    'durban',
    'Durban',
    'டர்பன்',
    -29.86,
    31.02,
  ),
  ...rows(UK, 'Europe/London', [
    ['london', 'London', 'லண்டன்', 51.51, -0.13],
    ['birmingham', 'Birmingham', 'பர்மிங்காம்', 52.49, -1.89],
  ]),
  far({ en: 'France', ta: 'பிரான்சு' }, 'Europe/Paris', 'paris', 'Paris', 'பாரிசு', 48.86, 2.35),
  far(
    { en: 'Germany', ta: 'ஜெர்மனி' },
    'Europe/Berlin',
    'frankfurt',
    'Frankfurt',
    'பிராங்க்பர்ட்',
    50.11,
    8.68,
  ),
  far(
    { en: 'Switzerland', ta: 'சுவிட்சர்லாந்து' },
    'Europe/Zurich',
    'zurich',
    'Zurich',
    'சூரிக்',
    47.38,
    8.54,
  ),
  far({ en: 'Norway', ta: 'நார்வே' }, 'Europe/Oslo', 'oslo', 'Oslo', 'ஒசுலோ', 59.91, 10.75),
  far(CA, 'America/Toronto', 'toronto', 'Toronto', 'டொராண்டோ', 43.65, -79.38),
  far(CA, 'America/Vancouver', 'vancouver', 'Vancouver', 'வான்கூவர்', 49.28, -123.12),
  ...rows(US, 'America/New_York', [
    ['new-york', 'New York', 'நியூயார்க்', 40.71, -74.01],
    ['boston', 'Boston', 'பாஸ்டன்', 42.36, -71.06],
    ['washington', 'Washington DC', 'வாஷிங்டன்', 38.91, -77.04],
    ['atlanta', 'Atlanta', 'அட்லாண்டா', 33.75, -84.39],
  ]),
  ...rows(US, 'America/Chicago', [
    ['chicago', 'Chicago', 'சிகாகோ', 41.88, -87.63],
    ['dallas', 'Dallas', 'டல்லாஸ்', 32.78, -96.8],
    ['houston', 'Houston', 'ஹூஸ்டன்', 29.76, -95.37],
  ]),
  ...rows(US, 'America/Los_Angeles', [
    ['san-francisco', 'San Francisco', 'சான் பிரான்சிஸ்கோ', 37.77, -122.42],
    ['san-jose', 'San Jose', 'சான் ஹோசே', 37.34, -121.89],
    ['los-angeles', 'Los Angeles', 'லாஸ் ஏஞ்சலஸ்', 34.05, -118.24],
    ['seattle', 'Seattle', 'சியாட்டில்', 47.61, -122.33],
  ]),
  far(AU, 'Australia/Sydney', 'sydney', 'Sydney', 'சிட்னி', -33.87, 151.21),
  far(AU, 'Australia/Melbourne', 'melbourne', 'Melbourne', 'மெல்போர்ன்', -37.81, 144.96),
  far(
    { en: 'New Zealand', ta: 'நியூசிலாந்து' },
    'Pacific/Auckland',
    'auckland',
    'Auckland',
    'ஆக்லாந்து',
    -36.85,
    174.76,
  ),
];

const plain = (text: string) =>
  text
    .normalize('NFC')
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]/gu, '');

/** What people also call some of these towns. */
const ALSO: Readonly<Record<string, readonly string[]>> = {
  chennai: ['madras', 'மெட்ராஸ்'],
  coimbatore: ['kovai', 'கோவை', 'covai'],
  trichy: ['trichy', 'திருச்சி', 'thiruchirappalli', 'tiruchi'],
  tirunelveli: ['nellai', 'நெல்லை', 'thirunelveli'],
  thoothukudi: ['tuticorin', 'தூத்துகுடி'],
  thanjavur: ['tanjore', 'தஞ்சை'],
  ooty: ['ooty', 'ஊட்டி', 'udhagai', 'உதகை'],
  puducherry: ['pondicherry', 'pondy', 'பாண்டிச்சேரி', 'புதுவை'],
  kumbakonam: ['kudanthai', 'குடந்தை'],
  kanchipuram: ['kancheepuram', 'காஞ்சி'],
  tiruvannamalai: ['thiruvannamalai'],
  viluppuram: ['villupuram'],
  tiruppur: ['tirupur'],
  tiruvarur: ['thiruvarur'],
  tiruvallur: ['thiruvallur'],
  tirupathur: ['tirupattur'],
  bengaluru: ['bangalore', 'பெங்களூர்'],
  mysuru: ['mysore', 'மைசூர்'],
  kochi: ['cochin', 'ernakulam'],
  kozhikode: ['calicut'],
  thiruvananthapuram: ['trivandrum'],
  mumbai: ['bombay', 'பம்பாய்'],
  'new-delhi': ['delhi', 'டெல்லி'],
  kolkata: ['calcutta'],
  yangon: ['rangoon', 'ரங்கூன்'],
  ramanathapuram: ['ramnad'],
};

export const birthPlace = (id: string): BirthPlace | undefined =>
  BIRTH_PLACES.find((p) => p.id === id);

/** Towns whose Tamil, English or everyday name begins with the words, then those that hold them. */
export function findPlaces(query: string, limit = 6): readonly BirthPlace[] {
  const q = plain(query);
  if (!q) return BIRTH_PLACES.slice(0, limit);
  const rank = (p: BirthPlace) => {
    const names = [p.name.en, p.name.ta, ...(ALSO[p.id] ?? [])].map(plain);
    if (names.some((n) => n.startsWith(q))) return 0;
    if (names.some((n) => n.includes(q))) return 1;
    return [p.within.en, p.within.ta].map(plain).some((n) => n.startsWith(q)) ? 2 : 3;
  };
  return BIRTH_PLACES.map((p, i) => ({ p, i, r: rank(p) }))
    .filter((x) => x.r < 3)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.p);
}
