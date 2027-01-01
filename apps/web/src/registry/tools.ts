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
    title: { en: 'Full panchangam', ta: 'முழு பஞ்சாங்கம்' },
    description: {
      en: 'Every limb and timing of any day, in your town.',
      ta: 'எந்த நாளுக்கும், உங்கள் ஊரில், அத்தனை விவரமும்.',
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
    title: { en: 'Dasa and bhukti', ta: 'தசா புக்தி' },
    description: {
      en: 'Which graha a life is in now, and when it turns.',
      ta: 'இப்போது எந்தத் தசை, அடுத்து எப்போது மாறும்.',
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
    title: { en: 'Name number', ta: 'பெயர் எண்' },
    description: { en: 'Count a name letter by letter.', ta: 'பெயரை எழுத்து எழுத்தாக எண்ணிப் பார்.' },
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
    title: { en: 'Lagnam and the 12 houses', ta: 'லக்னம், 12 பாவங்கள்' },
    description: {
      en: 'Turn the rising sign and watch the houses walk round.',
      ta: 'லக்னத்தை மாற்றினால் வீடுகள் நகரும்.',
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
    title: { en: 'Kolam', ta: 'கோலம்' },
    description: { en: 'Today’s kolam, stroke by stroke.', ta: 'இன்றைய கோலம், இழை இழையாக.' },
    icon: 'sparkle',
    pillar: 'explore',
    kind: 'instrument',
    status: 'live',
    phase: 1,
  },
  {
    id: 'sky',
    href: '/sky',
    title: { en: 'The sky now', ta: 'இப்போதைய வானம்' },
    description: {
      en: 'Where the nine grahas stand, and when they move on.',
      ta: 'நவகிரகங்கள் நிற்கும் இடமும், பெயரும் நாளும்.',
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
      en: 'The month’s sheets and its special days.',
      ta: 'மாதத்தின் தாள்களும் முக்கிய நாட்களும்.',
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
      en: 'Their days, colours, grains and temples.',
      ta: 'நாள், நிறம், தானியம், தலங்கள்.',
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
    title: { en: 'The twelve rasis', ta: 'பன்னிரண்டு ராசிகள்' },
    description: { en: 'The fixed houses of the Tamil chart.', ta: 'தமிழ்க் கட்டத்தின் நிலையான வீடுகள்.' },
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
    title: { en: 'The twenty-seven stars', ta: 'இருபத்தேழு நட்சத்திரங்கள்' },
    description: {
      en: 'The stars the Moon visits, one each day.',
      ta: 'நிலவு நாளுக்கு ஒன்றாகச் சந்திக்கும் நட்சத்திரங்கள்.',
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
      en: 'What tradition says of each, and its graha.',
      ta: 'ஒவ்வொன்றையும் பற்றி மரபு சொல்வது.',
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
      en: 'Josiyam from the beginning, in short lessons.',
      ta: 'ஜோசியத்தை முதலிலிருந்து, சிறு பாடங்களில்.',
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
    title: { en: 'Word list', ta: 'சொற்களஞ்சியம்' },
    description: { en: 'Tamil sky words in plain language.', ta: 'ஜோதிடச் சொற்கள் எளிய தமிழில்.' },
    icon: 'book',
    pillar: 'learn',
    kind: 'learn',
    status: 'live',
    phase: 1,
  },
  {
    id: 'jathagam',
    href: '/jathagam',
    title: { en: 'Jathagam', ta: 'ஜாதகம்' },
    description: {
      en: 'The rasi and navamsam charts of a birth.',
      ta: 'ஒரு பிறப்பின் ராசி, நவாம்சக் கட்டங்கள்.',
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
    title: { en: 'Marriage porutham', ta: 'திருமணப் பொருத்தம்' },
    description: {
      en: 'Ten things families compare, with reasons.',
      ta: 'இரு நட்சத்திரங்களுக்கு இடையே பத்தும் காரணத்தோடு.',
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
    title: { en: 'Muhurtham days', ta: 'முகூர்த்த நாட்கள்' },
    description: {
      en: 'The coming days for a wedding or a new home.',
      ta: 'திருமணம், புதுமனைக்கு வரும் நாட்கள்.',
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
    title: { en: 'First letters for a name', ta: 'பெயரின் முதல் எழுத்து' },
    description: { en: 'The letter each birth star gives.', ta: 'ஒவ்வொரு நட்சத்திரமும் தரும் எழுத்து.' },
    icon: 'sparkle',
    pillar: 'calculate',
    kind: 'instrument',
    status: 'live',
    phase: 3,
  },
  {
    id: 'star-dates',
    href: '/calendar/star-dates',
    title: { en: 'Star birthday', ta: 'நட்சத்திரப் பிறந்தநாள்' },
    description: {
      en: 'When a star or thithi comes round again.',
      ta: 'நட்சத்திரமோ திதியோ மீண்டும் வரும் நாள்.',
    },
    icon: 'calendar',
    pillar: 'today',
    kind: 'instrument',
    status: 'live',
    phase: 1,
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
