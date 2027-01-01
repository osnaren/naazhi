'use client';

import {
  addDays,
  computeDailyPanchangam,
  lagnamTimeline,
  localDay,
  RASI_IDS,
  datedVimshottari,
  tamilNamingLetters,
  type NakshatraId,
  type Pada,
  type RasiId,
} from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { DateKolam, GRAHA_WORLDS } from '@naazhi/ui';
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { placeOf, useBirth, useNatal } from '@/features/birth/birth';
import { DASA_YEARS, runningAt } from '@/features/dasa/periods';
import { quickPaper } from '@/features/paper/day';
import { lookForCeremony } from '@/features/muhurtham/look';
import { savedCity } from '@/features/today/selection';
import { Link } from '@/i18n/navigation';
import { useSettings } from '@/lib/settings/store';
import './objects.css';

export interface FloorTool {
  readonly id: string;
  readonly href: string;
  readonly title: string;
  readonly line: string;
}
export interface FloorNames {
  readonly rasis: Readonly<Record<RasiId, string>>;
  readonly stars: Readonly<Record<NakshatraId, string>>;
}

/** Where the twelve rasis sit in a Tamil chart, from Mesham, as rows and columns of four. */
const SEATS = [
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 4],
  [4, 3],
  [4, 2],
  [4, 1],
  [3, 1],
  [2, 1],
  [1, 1],
] as const;

/** What the real tools would say this minute, small enough to lay on the floor. */
function useFloor(locale: Locale) {
  const { birth } = useBirth();
  const natal = useNatal(birth);
  const dasaYear = useSettings((s) => s.dasaYear);
  const [nextDate, setNextDate] = useState<string | null>(null);
  const ready = birth !== null;

  const today = useMemo(() => {
    if (!ready) return null;
    const city = savedCity();
    const now = new Date();
    return {
      city,
      date: localDay(now, city.timeZone),
      rising: lagnamTimeline(now, new Date(+now + 4 * 3_600_000), city.coords)[0]!.rasi,
    };
  }, [ready]);

  const life = useMemo(() => {
    if (!birth || !natal) return null;
    const moon = natal.chart.planets.find((p) => p.graha === 'chandran')!;
    const place = placeOf(birth.placeId);
    const periods = datedVimshottari(natal.instant, moon.longitude, DASA_YEARS[dasaYear]).periods;
    return {
      planets: natal.chart.planets,
      lagnam: birth.timeKnown ? natal.chart.ascendant.rasi : null,
      moon,
      letter: tamilNamingLetters(moon.star, moon.pada as Pada).options[0]!.letters,
      lords: periods.map((p) => p.lord),
      at: runningAt(periods, Math.max(+new Date(), +natal.instant))?.mahaAt ?? 0,
      month: computeDailyPanchangam(birth.day, place.coords, undefined, place.timeZone).tamilMonth,
      day: birth.day,
    };
  }, [birth, dasaYear, natal]);

  // The next muhurtham takes some looking, so it waits until the page has settled.
  useEffect(() => {
    if (!today) return;
    let i = 0;
    let timer = setTimeout(function step() {
      const date = addDays(today.date, i++);
      if (lookForCeremony('wedding', date, today.city.id, false)) setNextDate(date);
      else if (i < 90) timer = setTimeout(step, 12);
    }, 500);
    return () => clearTimeout(timer);
  }, [today]);

  return { today, life, nextDate, locale };
}

const Paper = ({ date, children }: { date: string; children: ReactNode }) => {
  const paper = quickPaper(date);
  return (
    <span
      className="fo-paper"
      style={{ '--slip': paper.ground, '--slip-ink': paper.ink } as CSSProperties}
    >
      {children}
    </span>
  );
};

function ObjectFor({
  id,
  floor,
  names,
}: {
  id: string;
  floor: ReturnType<typeof useFloor>;
  names: FloorNames;
}) {
  const { today, life, nextDate, locale } = floor;
  if (!today || !life) return null;
  switch (id) {
    case 'jathagam':
      return (
        <span className="fo-chart">
          {RASI_IDS.map((r, i) => (
            <i
              key={r}
              data-lagnam={life.lagnam === r || undefined}
              style={{ gridRow: SEATS[i]![0], gridColumn: SEATS[i]![1] }}
            >
              {life.planets
                .filter((p) => p.rasi === r)
                .map((p) => (
                  <em key={p.graha} style={{ background: GRAHA_WORLDS[p.graha].ink }} />
                ))}
            </i>
          ))}
          <b>{names.rasis[life.moon.rasi]}</b>
        </span>
      );
    case 'dasa-cycle':
      return (
        <span className="fo-cord">
          {life.lords
            .slice(Math.max(0, Math.min(life.at - 1, 6)), Math.max(3, Math.min(life.at + 2, 9)))
            .map((lord) => (
              // Decoration beside the written name; the file is already small.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={lord}
                src={`/portraits/${lord}.webp`}
                alt=""
                data-now={life.lords[life.at] === lord || undefined}
              />
            ))}
        </span>
      );
    case 'porutham':
      return (
        <svg viewBox="0 0 150 110" className="fo-tie">
          <rect x="6" y="20" width="56" height="74" rx="5" transform="rotate(-5 34 57)" />
          <rect x="88" y="20" width="56" height="74" rx="5" transform="rotate(5 116 57)" />
          <path d="M34 42C52 30 60 66 75 56S98 30 116 42" />
          <path d="M75 56C58 40 52 54 64 62S96 46 90 60 62 74 64 60 86 38 90 54 88 74 75 56" />
          <path d="M70 66C66 82 62 84 58 92M80 66C84 82 88 84 92 92" />
        </svg>
      );
    case 'baby-names':
      return (
        <b lang="ta" className="fo-flour">
          {life.letter}
        </b>
      );
    case 'star-dates':
      return (
        <Paper date={life.day}>
          <small>{pick(life.month.name, locale)}</small>
          <b>{names.stars[life.moon.star]}</b>
        </Paper>
      );
    case 'muhurtham':
      return (
        <span className="fo-stack" data-found={nextDate !== null || undefined}>
          <Paper date={nextDate ?? today.date}>
            <strong>{nextDate ? Number(nextDate.slice(8)) : ''}</strong>
          </Paper>
        </span>
      );
    case 'today':
      return (
        <Paper date={today.date}>
          <strong>{Number(today.date.slice(8))}</strong>
        </Paper>
      );
    case 'kolam':
      return <DateKolam date={today.date} className="fo-kolam" />;
    case 'numerology':
      return (
        <span className="fo-count">
          <b lang={locale}>{locale === 'ta' ? 'அ' : 'A'}</b>
          <i>1</i>
        </span>
      );
    case 'lagnam':
      return (
        <span className="fo-east">
          <svg viewBox="0 0 140 62">
            <circle cx="70" cy="60" r="30" />
            <path d="M70 22V6M44 30 34 17M96 30l10-13M27 48 12 42M113 48l15-6" />
            <path d="M0 60H140" />
          </svg>
          <b>{names.rasis[today.rising]}</b>
        </span>
      );
    default:
      return null;
  }
}

/** The tools laid out on the red floor, each as the thing it is, already at work. */
export function ToolsOnTheFloor({
  locale,
  groups,
  names,
}: {
  locale: Locale;
  groups: readonly {
    readonly title: string;
    readonly before?: ReactNode;
    readonly tools: readonly FloorTool[];
  }[];
  names: FloorNames;
}) {
  const floor = useFloor(locale);
  return groups.map((group) => (
    <section key={group.title}>
      <h2 className="tb-h">{group.title}</h2>
      {group.before}
      <ul className="fo">
        {group.tools.map((tool) => (
          <li key={tool.id}>
            <Link href={tool.href}>
              <span className="fo-thing" aria-hidden>
                <ObjectFor id={tool.id} floor={floor} names={names} />
              </span>
              <b>{tool.title}</b>
              <small>{tool.line}</small>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  ));
}
