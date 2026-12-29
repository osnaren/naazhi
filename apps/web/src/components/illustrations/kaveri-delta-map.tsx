import type { GrahaId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';

/** Where the nine temples stand to one another. The box is 560 by 300. */
const TEMPLES: readonly { graha: GrahaId; en: string; ta: string; x: number; y: number }[] = [
  { graha: 'chandran', en: 'Thingalur', ta: 'திங்களூர்', x: 112, y: 214 },
  { graha: 'guru', en: 'Alangudi', ta: 'ஆலங்குடி', x: 248, y: 266 },
  { graha: 'rahu', en: 'Thirunageswaram', ta: 'திருநாகேஸ்வரம்', x: 278, y: 196 },
  { graha: 'suriyan', en: 'Suryanar Kovil', ta: 'சூரியனார் கோயில்', x: 324, y: 152 },
  { graha: 'sukran', en: 'Kanjanur', ta: 'கஞ்சனூர்', x: 368, y: 132 },
  { graha: 'sevvai', en: 'Vaitheeswaran Koil', ta: 'வைத்தீஸ்வரன் கோயில்', x: 462, y: 74 },
  { graha: 'budhan', en: 'Thiruvenkadu', ta: 'திருவெண்காடு', x: 544, y: 102 },
  { graha: 'kethu', en: 'Keezhaperumpallam', ta: 'கீழப்பெரும்பள்ளம்', x: 548, y: 156 },
  { graha: 'sani', en: 'Thirunallar', ta: 'திருநள்ளாறு', x: 492, y: 258 },
];

const WORDS = {
  sea: { en: 'Sea', ta: 'கடல்' },
  town: { en: 'Kumbakonam', ta: 'கும்பகோணம்' },
  map: {
    en: 'Map: the nine temples lie along the Kaveri near Kumbakonam',
    ta: 'வரைபடம்: கும்பகோணம் அருகே காவிரிக் கரையில் ஒன்பது கோயில்கள்',
  },
};

/** The Kaveri delta with nine lamps, and the one this page is about lit and named. */
export function KaveriDeltaMap({ lit, locale }: { lit: GrahaId; locale: Locale }) {
  const here = TEMPLES.find((t) => t.graha === lit)!;
  const right = here.x > 330;
  return (
    <svg
      viewBox="40 30 580 290"
      role="img"
      aria-label={pick(WORDS.map, locale)}
      className="h-auto w-full"
    >
      <path
        d="M578 24C598 78 588 134 574 190S552 286 544 330H640V24Z"
        fill="#2f7fa6"
        fillOpacity=".55"
      />
      <g fill="none" stroke="#4aa3c4" strokeLinecap="round">
        <path d="M20 197C118 188 198 158 292 162S462 128 584 138" strokeWidth="11" />
        <path d="M150 176C248 130 356 106 462 94S552 94 588 96" strokeWidth="6" />
        <path d="M210 174C290 218 378 238 566 250" strokeWidth="6" />
      </g>
      <g fill="var(--nz-ink)">
        <rect x="232" y="192" width="13" height="13" />
        <text x="222" y="150" textAnchor="middle" fontSize="23" fontWeight="600">
          {pick(WORDS.town, locale)}
        </text>
        <text x="614" y="210" textAnchor="end" fontSize="23" fontWeight="600">
          {pick(WORDS.sea, locale)}
        </text>
      </g>
      {TEMPLES.filter((t) => t !== here).map((t) => (
        <circle key={t.graha} cx={t.x} cy={t.y} r="6.5" fill="#ffc766" fillOpacity=".7" />
      ))}
      <circle cx={here.x} cy={here.y} r="34" fill="#ffc766" fillOpacity=".25" />
      <circle cx={here.x} cy={here.y} r="13" fill="#ffd98a" />
      <text
        x={here.x + (right ? -24 : 24)}
        y={here.y + 34}
        textAnchor={right ? 'end' : 'start'}
        fontSize="31"
        fontWeight="750"
        fill="var(--nz-gold-bright)"
        stroke="var(--nz-bg)"
        strokeWidth="6"
        paintOrder="stroke"
      >
        {pick(here, locale)}
      </text>
    </svg>
  );
}
