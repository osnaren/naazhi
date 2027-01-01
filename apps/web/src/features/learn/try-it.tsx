'use client';

import { localDay, TAMIL_60_YEARS, TAMIL_MONTHS, type GrahaId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Segmented } from '@naazhi/ui';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { getDay } from '@/features/paper/day';
import { DaylightLab } from '@/features/paper/daylight-lab';
import { useNow } from '@/features/paper/use-now';
import { dateWords, minutesIn, timeWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { useFeedback } from '@/lib/settings/use-feedback';

const COURT: readonly {
  readonly id: GrahaId;
  readonly en: string;
  readonly ta: string;
  readonly friends: readonly GrahaId[];
  readonly neutral: readonly GrahaId[];
  readonly enemies: readonly GrahaId[];
}[] = [
  {
    id: 'suriyan',
    en: 'Surya',
    ta: 'சூரியன்',
    friends: ['chandran', 'sevvai', 'guru'],
    neutral: ['budhan'],
    enemies: ['sukran', 'sani'],
  },
  {
    id: 'chandran',
    en: 'Chandra',
    ta: 'சந்திரன்',
    friends: ['suriyan', 'budhan'],
    neutral: ['sevvai', 'guru', 'sukran', 'sani'],
    enemies: [],
  },
  {
    id: 'sevvai',
    en: 'Sevvai',
    ta: 'செவ்வாய்',
    friends: ['suriyan', 'chandran', 'guru'],
    neutral: ['sukran', 'sani'],
    enemies: ['budhan'],
  },
  {
    id: 'budhan',
    en: 'Budhan',
    ta: 'புதன்',
    friends: ['suriyan', 'sukran'],
    neutral: ['sevvai', 'guru', 'sani'],
    enemies: ['chandran'],
  },
  {
    id: 'guru',
    en: 'Guru',
    ta: 'குரு',
    friends: ['suriyan', 'chandran', 'sevvai'],
    neutral: ['sani'],
    enemies: ['budhan', 'sukran'],
  },
  {
    id: 'sukran',
    en: 'Sukran',
    ta: 'சுக்கிரன்',
    friends: ['budhan', 'sani'],
    neutral: ['sevvai', 'guru'],
    enemies: ['suriyan', 'chandran'],
  },
  {
    id: 'sani',
    en: 'Sani',
    ta: 'சனி',
    friends: ['budhan', 'sukran'],
    neutral: ['guru'],
    enemies: ['suriyan', 'chandran', 'sevvai'],
  },
];

/** Choose a graha and see who stands with it, who stands apart, and who does neither. */
export function GrahaCourt({ locale }: { locale: Locale }) {
  const t = useTranslations('learn');
  const feedback = useFeedback();
  const [chosen, setChosen] = useState<GrahaId>('guru');
  const centre = COURT.find((g) => g.id === chosen)!;
  const row = (kind: 'friends' | 'neutral' | 'enemies') => (
    <div className="try-row" data-kind={kind}>
      <h3>{t(`court.${kind}`)}</h3>
      {centre[kind].length === 0 ? (
        <p>{t('court.none')}</p>
      ) : (
        <ul>
          {centre[kind].map((id) => {
            const g = COURT.find((x) => x.id === id)!;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    feedback.play('veenaPluck', { pitch: COURT.indexOf(g) * 2 });
                    setChosen(id);
                  }}
                >
                  <Image src={`/portraits/${id}.webp`} alt="" width={76} height={76} />
                  {pick(g, locale)}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
  return (
    <div className="try-court" aria-live="polite">
      <div className="try-centre">
        <Image src={`/portraits/${chosen}.webp`} alt="" width={180} height={180} key={chosen} />
        <h2 className="font-display">{pick(centre, locale)}</h2>
        <p>{t('court.how')}</p>
      </div>
      {row('friends')}
      {row('neutral')}
      {row('enemies')}
    </div>
  );
}

const CUTS = [
  { id: 'rasi', parts: 1 },
  { id: 'drekkana', parts: 3 },
  { id: 'navamsam', parts: 9 },
  { id: 'dasamsam', parts: 10 },
] as const;

/** Slide a planet through one rasi and watch which piece of each division it falls in. */
export function Divisions() {
  const t = useTranslations('learn');
  const [degree, setDegree] = useState(14.5);
  const whole = Math.floor(degree);
  const minutes = String(Math.round((degree - whole) * 60)).padStart(2, '0');
  return (
    <div className="try-cuts">
      <h2 className="font-display">{t('cuts.title')}</h2>
      <p className="try-big" aria-hidden>
        {whole}° {minutes}′
      </p>
      <input
        type="range"
        min={0}
        max={29.9}
        step={0.1}
        value={degree}
        onChange={(e) => setDegree(Number(e.target.value))}
        aria-label={t('cuts.degree')}
        aria-valuetext={`${whole}° ${minutes}′`}
      />
      {CUTS.map(({ id, parts }) => {
        const at = Math.min(parts, Math.floor(degree / (30 / parts)) + 1);
        return (
          <div key={id}>
            <h3>{t(`cuts.${id}`)}</h3>
            <p>{t('cuts.piece', { n: at, total: parts })}</p>
            <div aria-hidden>
              {Array.from({ length: parts }, (_, i) => (
                <i key={i} data-on={i + 1 === at || undefined} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const SIRUPOZHUDHU = [
  {
    id: 'vaigarai',
    hours: '02:00 – 06:00',
    en: 'Vaigarai (Pre-Dawn)',
    ta: 'வைகறை',
    mood: { en: 'Kolam & Margazhi stillness', ta: 'அதிகாலை கோலம் & தியானம்' },
  },
  {
    id: 'kaalai',
    hours: '06:00 – 10:00',
    en: 'Kaalai (Morning)',
    ta: 'காலை',
    mood: { en: 'Fresh vigour & beginnings', ta: 'புதிய தொடக்கம் & உற்சாகம்' },
  },
  {
    id: 'nanpagal',
    hours: '10:00 – 14:00',
    en: 'Nanpagal (High Noon)',
    ta: 'நண்பகல்',
    mood: { en: 'Solar zenith & peak effort', ta: 'உச்சி வெயில் & செயல்' },
  },
  {
    id: 'erpaadu',
    hours: '14:00 – 18:00',
    en: 'Erpaadu (Afternoon)',
    ta: 'எற்பாடு',
    mood: { en: 'Softening light & reflection', ta: 'தணியும் வெயில் & சிந்தனை' },
  },
  {
    id: 'maalai',
    hours: '18:00 – 22:00',
    en: 'Maalai (Twilight)',
    ta: 'மாலை',
    mood: { en: 'Brass lamps & family hearth', ta: 'விளக்கேற்றம் & குடும்பம்' },
  },
  {
    id: 'yaamam',
    hours: '22:00 – 02:00',
    en: 'Yaamam (Midnight)',
    ta: 'யாமம்',
    mood: { en: 'Deep rest & starry quiet', ta: 'ஆழ்ந்த ஓய்வு & விண்மீன்கள்' },
  },
] as const;

const PERUMPOLUDHU = [
  { en: 'Ila-venil (Spring)', ta: 'இளவேனில்', months: [0, 1] },
  { en: 'Mudhu-venil (High Summer)', ta: 'முதுவேனில்', months: [2, 3] },
  { en: 'Kaar (Monsoon)', ta: 'கார் காலம்', months: [4, 5] },
  { en: 'Koodhir (Cool Autumn)', ta: 'கூதிர் காலம்', months: [6, 7] },
  { en: 'Mun-pani (Early Mist)', ta: 'முன்பனி', months: [8, 9] },
  { en: 'Pin-pani (Late Dew)', ta: 'பின்பனி', months: [10, 11] },
] as const;

/** The old Tamil divisions of time: six seasons, six parts of a day, sixty named years. */
export function OldTime({ locale }: { locale: Locale }) {
  const t = useTranslations('learn');
  const feedback = useFeedback();
  const now = useNow();
  const [show, setShow] = useState<'seasons' | 'day' | 'years'>('seasons');
  const currentYearEn = now
    ? getDay(localDay(new Date(now), savedCity().timeZone), savedCity().id).reading.tamilYear.en
    : null;
  return (
    <div className="try-time">
      <h2 className="font-display">{t('time.title')}</h2>
      <Segmented
        label={t('time.title')}
        value={show}
        onChange={(v) => {
          feedback.play('tick');
          setShow(v);
        }}
        options={(['seasons', 'day', 'years'] as const).map((v) => ({
          value: v,
          label: t(`time.${v}`),
        }))}
      />
      {show === 'seasons' && (
        <dl>
          {PERUMPOLUDHU.map((s) => (
            <div key={s.en}>
              <dt>{pick(s, locale)}</dt>
              <dd>{s.months.map((m) => pick(TAMIL_MONTHS[m]!.name, locale)).join(', ')}</dd>
            </div>
          ))}
        </dl>
      )}
      {show === 'day' && (
        <dl>
          {SIRUPOZHUDHU.map((s) => (
            <div key={s.id}>
              <dt>{pick(s, locale)}</dt>
              <dd>
                {s.hours}
                <small>{pick(s.mood, locale)}</small>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {show === 'years' && (
        <ol>
          {TAMIL_60_YEARS.map((year, i) => (
            <li key={year.en} value={i + 1} data-now={year.en === currentYearEn || undefined}>
              {pick(year, locale)}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

const TEN: readonly {
  n: number;
  en: string;
  ta: string;
  first?: boolean;
  q: { en: string; ta: string };
}[] = [
  {
    n: 1,
    en: 'Dhinam',
    ta: 'தினம்',
    q: { en: 'Daily health, calm rhythm & everyday ease', ta: 'அன்றாட நலன் மற்றும் மன அமைதி' },
  },
  {
    n: 2,
    en: 'Ganam',
    ta: 'கணம்',
    q: { en: 'Temperament harmony (Deva, Manushya, Rakshasa)', ta: 'குண இயல்புகளின் இணக்கம்' },
  },
  {
    n: 3,
    en: 'Mahendram',
    ta: 'மகேந்திரம்',
    q: { en: 'Shared abundance & family flourishing', ta: 'குடும்ப வளம் மற்றும் சந்ததி நலம்' },
  },
  {
    n: 4,
    en: 'Stree Dheergam',
    ta: 'ஸ்திரீ தீர்க்கம்',
    q: { en: 'Sustained prosperity & mutual protection', ta: 'நீடித்த மகிழ்ச்சி மற்றும் செல்வம்' },
  },
  {
    n: 5,
    en: 'Yoni',
    ta: 'யோனி',
    q: { en: 'Instinctual warmth, affection & closeness', ta: 'இயல்பான அன்பும் நெருக்கமும்' },
  },
  {
    n: 6,
    en: 'Rasi',
    ta: 'ராசி',
    first: true,
    q: { en: 'Emotional wavelength between both Moon signs', ta: 'இரு சந்திர ராசிகளின் மன ஒற்றுமை' },
  },
  {
    n: 7,
    en: 'Rasiyathipathi',
    ta: 'ராசியதிபதி',
    first: true,
    q: {
      en: 'Whether the two Moon-sign lords are allies (Natpu)',
      ta: 'இரு ராசி அதிபதிகளின் கிரக நட்பு',
    },
  },
  {
    n: 8,
    en: 'Vasyam',
    ta: 'வசியம்',
    q: { en: 'Natural fondness & effortless understanding', ta: 'இயல்பான ஈர்ப்பும் புரிதலும்' },
  },
  {
    n: 9,
    en: 'Rajju',
    ta: 'ரஜ்ஜு',
    first: true,
    q: {
      en: 'Complementary life-path rhythm across five zones',
      ta: 'வாழ்க்கைப் பயணத்தின் உறுதியும் சமநிலையும்',
    },
  },
  {
    n: 10,
    en: 'Vedhai',
    ta: 'வேதை',
    q: {
      en: 'Checking that the two birth stars do not form a clash pair',
      ta: 'குறிப்பிட்ட நட்சத்திர முரண் இல்லாமை',
    },
  },
];

/** The ten matches, with the three most weight is given to marked. */
export function TenMatches({ locale }: { locale: Locale }) {
  const t = useTranslations('learn');
  return (
    <div className="try-ten">
      <h2 className="font-display">{t('ten.title')}</h2>
      <p>{t('ten.first')}</p>
      <ol>
        {TEN.map((m) => (
          <li key={m.n} data-first={m.first}>
            <strong>{pick(m, locale)}</strong>
            {pick(m.q, locale)}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The five limbs as they stand today, in the reader's own city. */
export function LimbsToday({ locale }: { locale: Locale }) {
  const t = useTranslations('learn');
  const p = useTranslations('paper');
  const now = useNow();
  if (!now) return null;
  const city = savedCity();
  const day = getDay(localDay(new Date(now), city.timeZone), city.id);
  const { reading } = day;
  const rows = [
    [t('weekday'), pick(reading.kalams.vaaram, locale), null],
    [p('names.thithi'), pick(reading.thithi.name, locale), reading.thithi.endsAt],
    [p('names.star'), pick(day.star, locale), reading.nakshatram.endsAt],
    [p('names.yogam'), pick(reading.yogam.name, locale), reading.yogam.endsAt],
    [p('names.karanam'), pick(reading.karanam.name, locale), reading.karanam.endsAt],
  ] as const;
  return (
    <div className="space-y-10">
      <div className="try-time">
        <h2 className="font-display">{t('limbsToday', { city: pick(city.name, locale) })}</h2>
        <dl>
          {rows.map(([name, value, ends]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                {value}
                {ends && (
                  <small>{p('until', { time: timeWords(ends, city.timeZone, locale) })}</small>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="nz-leaf rounded p-5 shadow-md">
        <DaylightLab
          initialSunriseMin={minutesIn(reading.kalams.sunrise, city.timeZone)}
          initialSunsetMin={minutesIn(reading.kalams.sunset, city.timeZone)}
          initialWeekday={reading.kalams.weekday}
          cityName={pick(city.name, locale).replace(/ \(.*\)/, '')}
          dateLabel={dateWords(day.date, locale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
          locale={locale}
        />
      </div>
    </div>
  );
}
