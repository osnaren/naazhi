import type { Localized } from '@naazhi/i18n';

export type ToolStatus = 'live' | 'building' | 'planned';
export type ToolPillar = 'explore' | 'learn' | 'calculate' | 'today';
/** Distinguishes interactive calculators/instruments from reference atlas and lessons. */
export type ToolKind = 'instrument' | 'atlas' | 'learn';
export type ToolIcon =
  | 'numbers'
  | 'grahas'
  | 'book'
  | 'star'
  | 'orbit'
  | 'calendar'
  | 'clock'
  | 'chart'
  | 'timeline'
  | 'rings'
  | 'name'
  | 'sunrise'
  | 'sparkle';

export interface Tool {
  readonly id: string;
  /** Path without the locale prefix. Only live tools need one. */
  readonly href?: string;
  readonly title: Localized;
  readonly description: Localized;
  readonly icon: ToolIcon;
  readonly pillar: ToolPillar;
  readonly kind: ToolKind;
  readonly status: ToolStatus;
  readonly phase: number;
  /** Shown in the main navigation. */
  readonly nav?: boolean;
}

/**
 * The single list of everything Naazhi offers or will offer. Navigation, the home page grid,
 * the roadmap and the sitemap all read from here, so adding a tool is one entry plus its
 * feature folder and route.
 */
export const TOOLS: readonly Tool[] = [
  {
    id: 'today',
    href: '/today',
    title: { en: 'Today in Tamil time', ta: 'இன்றைய தமிழ் நேரம்' },
    description: {
      en: 'The full panchangam of any day in your city, with Gowri timings, 7-day comparison and Vakya reference.',
      ta: 'உங்கள் ஊரில் எந்த நாளுக்கும் முழு பஞ்சாங்கம், கௌரி நேரம், 7 நாள் ஒப்பீடு மற்றும் வாக்கிய குறிப்புடன்.',
    },
    icon: 'clock',
    pillar: 'today',
    kind: 'instrument',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'dasa-cycle',
    href: '/dasa',
    title: { en: '120-year Dasa & Bhukti', ta: '120 ஆண்டு தசா & புக்தி' },
    description: {
      en: 'Full Vimshottari Mahadasa, Bhukti and Antharam workbench by birth time, dasa balance or birth star.',
      ta: 'பிறந்த நேரம், தசா இருப்பு அல்லது நட்சத்திரம் மூலம் முழு விம்சோத்தரி மகா தசை, புக்தி, அந்தரக் கணக்கு.',
    },
    icon: 'timeline',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 2,
    nav: true,
  },
  {
    id: 'numerology',
    href: '/numerology',
    title: { en: 'Name numerology', ta: 'பெயர் எண் கணிதம்' },
    description: {
      en: 'Count a name letter by letter, see its graha, and get a kolam of its own.',
      ta: 'பெயரை எழுத்து எழுத்தாக எண்ணி, அதன் கிரகத்தையும் அதற்கே உரிய கோலத்தையும் காணுங்கள்.',
    },
    icon: 'name',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'lagnam',
    href: '/lagnam',
    title: { en: 'Lagnam & 12 Bhavas', ta: 'லக்னம் & 12 பாவங்கள்' },
    description: {
      en: 'Change the rising sign on the South Indian chart and watch the twelve houses walk round.',
      ta: 'தென்னிந்திய கட்டத்தில் லக்னத்தை மாற்றி, பன்னிரண்டு பாவங்களும் நகர்வதைப் பாருங்கள்.',
    },
    icon: 'chart',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 1,
  },
  {
    id: 'kolam',
    href: '/kolam',
    title: { en: 'Kolam Studio', ta: 'கோலக் கூடம்' },
    description: {
      en: 'Eight authentic Tamil kolam families, today’s stroke-by-stroke pulli guide and printable sheets.',
      ta: 'எட்டுத் தமிழ் கோல வகைகள், இன்றைய புள்ளிக் கோல வழிகாட்டி மற்றும் அச்சிடும் தாள்கள்.',
    },
    icon: 'sparkle',
    pillar: 'explore',
    kind: 'instrument',
    status: 'live',
    phase: 1,
  },
  {
    id: 'sky',
    href: '/sky',
    title: { en: 'Live sidereal sky', ta: 'நேரடி நிரயன வானம்' },
    description: {
      en: 'See where all nine grahas stand right now, synced to the South Indian chart, with Peyarchi and eclipses.',
      ta: 'இப்போது நவகிரகங்கள் நிற்கும் இடங்கள், தென்னிந்தியக் கட்டம், பெயர்ச்சி மற்றும் கிரகணங்களுடன்.',
    },
    icon: 'orbit',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 2,
    nav: true,
  },
  {
    id: 'calendar',
    href: '/calendar',
    title: { en: 'Calendar', ta: 'நாட்காட்டி' },
    description: {
      en: 'Every sheet of the month, its special days, and the twelve Tamil months.',
      ta: 'மாதத்தின் எல்லாத் தாள்களும், முக்கிய நாட்களும், பன்னிரண்டு தமிழ் மாதங்களும்.',
    },
    icon: 'calendar',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
  },
  {
    id: 'grahas',
    href: '/grahas',
    title: { en: 'The nine grahas', ta: 'நவகிரகங்கள்' },
    description: {
      en: 'Days, colours, gems, grains, stars and the Navagraha temples of Tamil Nadu.',
      ta: 'நாள், நிறம், ரத்தினம், தானியம், நட்சத்திரம், தமிழ்நாட்டின் நவகிரகத் தலங்கள்.',
    },
    icon: 'grahas',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'rasis',
    href: '/rasis',
    title: { en: 'Twelve rasis', ta: 'பன்னிரண்டு ராசிகள்' },
    description: {
      en: 'The twelve fixed houses of the South Indian square chart, with lords and elements.',
      ta: 'தென்னிந்திய சதுரக் கட்டத்தின் 12 ராசிகள், அதிபதிகள், பூதங்கள் மற்றும் சின்னங்கள்.',
    },
    icon: 'chart',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'nakshatras',
    href: '/nakshatras',
    title: { en: 'Twenty-seven nakshatras', ta: 'இருபத்தேழு நட்சத்திரங்கள்' },
    description: {
      en: 'Every lunar star mansion along the ecliptic, with asterisms, deities and Vimshottari lords.',
      ta: 'சந்திரன் கடக்கும் 27 நட்சத்திரங்கள், விண்மீன் வடிவங்கள், தேவதைகள், அதிபதிகள்.',
    },
    icon: 'star',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'numbers',
    href: '/numbers',
    title: { en: 'Numbers 1 to 9', ta: 'எண்கள் 1 முதல் 9' },
    description: {
      en: 'What tradition says about each root number and the graha behind it.',
      ta: 'ஒவ்வொரு மூல எண்ணைப் பற்றியும் அதன் கிரகத்தைப் பற்றியும் மரபு சொல்வது.',
    },
    icon: 'numbers',
    pillar: 'explore',
    kind: 'atlas',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'learn',
    href: '/learn',
    title: { en: 'Lessons', ta: 'பாடங்கள்' },
    description: {
      en: 'Twelve illustrated lessons on josiyam, its history, the grahas, rasis, bhavas, panchangam, dasa and porutham.',
      ta: 'ஜோதிடம், அதன் வரலாறு, கிரகங்கள், ராசிகள், பாவங்கள், பஞ்சாங்கம், தசா, பொருத்தம் பற்றிய பன்னிரண்டு பாடங்கள்.',
    },
    icon: 'book',
    pillar: 'learn',
    kind: 'learn',
    status: 'live',
    phase: 1,
    nav: true,
  },
  {
    id: 'glossary',
    href: '/glossary',
    title: { en: 'Tamil astrology glossary', ta: 'ஜோதிடச் சொற்களஞ்சியம்' },
    description: {
      en: 'Searchable bilingual guide to essential Tamil and Sanskrit sky-craft terms.',
      ta: 'நாழிகை முதல் நவாம்சம் வரை முக்கிய தமிழ் ஜோதிடச் சொற்களுக்கான எளிய விளக்கங்கள்.',
    },
    icon: 'book',
    pillar: 'learn',
    kind: 'learn',
    status: 'live',
    phase: 1,
  },
  {
    id: 'jathagam',
    href: '/jathagam',
    title: { en: 'Jathagam generator', ta: 'ஜாதகக் கட்டம்' },
    description: {
      en: 'Your South Indian rasi and navamsam charts, drawn and explained square by square with encrypted local profiles.',
      ta: 'தென்னிந்திய முறையில் ராசி, நவாம்சக் கட்டங்கள் — உள்ளூர் மறையாக்கப்பட்ட சேமிப்புடன்.',
    },
    icon: 'chart',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 3,
  },
  {
    id: 'porutham',
    href: '/porutham',
    title: { en: 'Thirumana porutham', ta: 'திருமணப் பொருத்தம்' },
    description: {
      en: 'All ten classical Tamil poruthams explained transparently, never reduced to a scary score.',
      ta: 'பத்துப் பொருத்தங்களும் தெளிவான ஆதார விளக்கத்துடன், பயமுறுத்தும் மதிப்பெண்ணாக அல்ல.',
    },
    icon: 'rings',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 3,
  },
  {
    id: 'muhurtham',
    href: '/muhurtham',
    title: { en: 'Muhurtham finder', ta: 'முகூர்த்த நாள் தேடல்' },
    description: {
      en: 'Find auspicious wedding and house-opening windows with every limb and lagnam reason shown.',
      ta: 'திருமணம், புதுமனைப் புகுவிழாக்கான நல்ல நேரங்கள் — ஒவ்வொரு காரணத்துடனும்.',
    },
    icon: 'sunrise',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 3,
  },
  {
    id: 'baby-names',
    href: '/naming',
    title: { en: 'Names by nakshatra', ta: 'நட்சத்திரப்படி பெயர்கள்' },
    description: {
      en: 'All 108 nakshatra padam naming syllables across Tamil sources, linked directly to numerology.',
      ta: '108 நட்சத்திரப் பாதங்களுக்கு உரிய தமிழ் பெயர் எழுத்துகள் — எண் கணித இணைப்புடன்.',
    },
    icon: 'sparkle',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 3,
  },
  {
    id: 'star-dates',
    href: '/calendar/star-dates',
    title: { en: 'Star birthday & Thithi finder', ta: 'நட்சத்திர பிறந்தநாள் & திதித் தேடல்' },
    description: {
      en: 'Find the exact Gregorian date of any family Tamil star birthday or annual thithi in any year.',
      ta: 'எந்த ஆண்டிலும் குடும்ப நட்சத்திரப் பிறந்தநாள் அல்லது திதி வரும் ஆங்கிலத் தேதியை உடனே காணுங்கள்.',
    },
    icon: 'calendar',
    pillar: 'today',
    kind: 'instrument',
    status: 'live',
    phase: 4,
  },
  {
    id: 'rasi-palan',
    title: { en: 'Daily rasi palan', ta: 'தினசரி ராசி பலன்' },
    description: {
      en: 'The day for each rasi, read from where the Moon and grahas are travelling.',
      ta: 'சந்திரனும் கிரகங்களும் செல்லும் இடத்தைக் கொண்டு ஒவ்வொரு ராசிக்கும் இன்றைய நாள்.',
    },
    icon: 'sunrise',
    pillar: 'today',
    kind: 'instrument',
    status: 'planned',
    phase: 4,
  },
];

export const liveTools = (): Tool[] => TOOLS.filter((t) => t.status === 'live');
export const navTools = (): Tool[] => TOOLS.filter((t) => t.nav && t.href);
export const instrumentTools = (): Tool[] => TOOLS.filter((t) => t.kind === 'instrument');
export const atlasTools = (): Tool[] => TOOLS.filter((t) => t.kind === 'atlas');
export const learnTools = (): Tool[] => TOOLS.filter((t) => t.kind === 'learn');
