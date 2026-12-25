import type { Localized } from '@naazhi/i18n';
import type { ToolStatus } from './tools';

export interface Phase {
  readonly n: number;
  readonly status: ToolStatus;
  readonly title: Localized;
  readonly summary: Localized;
}

export const PHASES: readonly Phase[] = [
  {
    n: 1,
    status: 'live',
    title: { en: 'Foundation and numerology', ta: 'அடித்தளமும் எண் கணிதமும்' },
    summary: {
      en: 'The living sky, English and Tamil, themes, sound, name numerology, the grahas, the numbers and the first lessons.',
      ta: 'உயிருள்ள வானம், தமிழும் ஆங்கிலமும், தோற்றங்கள், ஒலி, பெயர் எண் கணிதம், கிரகங்கள், எண்கள், முதல் பாடங்கள்.',
    },
  },
  {
    n: 2,
    status: 'building',
    title: { en: 'Our own astronomy engine', ta: 'நமக்கான வானியல் கணிப்பு' },
    summary: {
      en: 'Planet positions computed in your browser from published astronomy, checked against NASA data. Then your rasi, star and lagnam.',
      ta: 'வெளியிடப்பட்ட வானியல் முறைகளைக் கொண்டு, நாசா தரவோடு சரிபார்த்து, உங்கள் உலாவியிலேயே கிரக நிலைகள். அதன் பின் உங்கள் ராசி, நட்சத்திரம், லக்னம்.',
    },
  },
  {
    n: 3,
    status: 'planned',
    title: { en: 'Every day', ta: 'ஒவ்வொரு நாளும்' },
    summary: {
      en: 'Panchangam, rahu kalam, nalla neram, rasi palan and the Tamil calendar for your city, ready to install as an app.',
      ta: 'உங்கள் ஊருக்கான பஞ்சாங்கம், ராகு காலம், நல்ல நேரம், ராசி பலன், தமிழ் நாட்காட்டி, செயலியாக நிறுவும் வசதியுடன்.',
    },
  },
  {
    n: 4,
    status: 'planned',
    title: { en: 'Your jathagam', ta: 'உங்கள் ஜாதகம்' },
    summary: {
      en: 'South Indian rasi and navamsam charts and your dasa timeline, explained square by square.',
      ta: 'தென்னிந்திய ராசி, நவாம்சக் கட்டங்களும் தசா காலவரிசையும், கட்டம் கட்டமாக விளக்கத்துடன்.',
    },
  },
  {
    n: 5,
    status: 'planned',
    title: { en: 'Matching and naming', ta: 'பொருத்தமும் பெயர் சூட்டலும்' },
    summary: {
      en: 'Thirumana porutham, names by nakshatra and a muhurtham finder.',
      ta: 'திருமணப் பொருத்தம், நட்சத்திரப்படி பெயர்கள், முகூர்த்த நாள் தேடல்.',
    },
  },
];
