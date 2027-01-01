'use client';

import { pick, type Locale } from '@naazhi/i18n';
import { DateKolam } from '@naazhi/ui';
import { Pin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { CSSProperties, Ref } from 'react';
import { Link } from '@/i18n/navigation';
import { dayNames, getDay, type Day } from './day';
import { MiniSheet } from './details';
import { ART } from './river/art';
import { togglePinned, usePinned } from './pinned';
import { PAPERS, riverLight } from '@naazhi/design';
import { dateWords } from './words';

/** A bundle of palm leaves on a wooden bracket. Opens the lessons. */
function OlaiBundle() {
  const { src, width, height } = ART.cutouts['olai-bundle']!;
  return (
    <span className="pp-wall-olai">
      {/* Decoration beside a written label; the file is already the right size. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} width={width} height={height} alt="" draggable={false} />
      <i aria-hidden />
    </span>
  );
}

/** A brass lamp, a water clock and a slate on a shelf. Opens the tools. */
function Shelf() {
  return (
    <svg viewBox="0 0 230 140" aria-hidden>
      <defs>
        <linearGradient id="pp-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#7a4e1e" />
          <stop offset=".3" stopColor="#e7bd63" />
          <stop offset=".52" stopColor="#fff0c4" />
          <stop offset=".72" stopColor="#c08a35" />
          <stop offset="1" stopColor="#6b4117" />
        </linearGradient>
        <linearGradient id="pp-copper" x1="0" x2="1">
          <stop offset="0" stopColor="#6d2f17" />
          <stop offset=".34" stopColor="#e08a56" />
          <stop offset="1" stopColor="#5c2612" />
        </linearGradient>
      </defs>
      <g fill="url(#pp-brass)">
        <path d="M22 116h36l-5-7h-9V62h-8v47h-9z" />
        <path d="M34 92h12v4H34zM33 78h14v5H33z" />
        <path d="M14 56q26 14 52 0-5 12-26 12T14 56z" />
        <path d="M37 54l3-26 3 26z" />
      </g>
      <g className="pp-flame">
        <path d="M14 55q-5-8 0-15 5 7 0 15zM66 55q-5-8 0-15 5 7 0 15z" fill="#ffd27a" />
        <path d="M14 55q-2.4-4 0-8 2.4 4 0 8zM66 55q-2.4-4 0-8 2.4 4 0 8z" fill="#fff8dc" />
      </g>
      <path d="M88 82q0 34 28 34t28-34z" fill="url(#pp-copper)" />
      <ellipse cx="116" cy="82" rx="28" ry="6" fill="#3a1a0c" />
      <ellipse cx="116" cy="83" rx="25" ry="4.6" fill="#5e93a6" />
      <path d="M106 81q10 5 20 0-3 4-10 4t-10-4z" fill="url(#pp-brass)" />
      <g transform="rotate(-5 188 84)">
        <rect x="162" y="52" width="50" height="64" rx="2.5" fill="#7a4a28" />
        <rect x="167" y="57" width="40" height="54" fill="#26302f" />
        <g stroke="#e8e6da" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M173 66h28M173 76h14M173 84h22M173 92h17" opacity=".8" />
          <circle cx="198" cy="98" r="6" opacity=".7" />
        </g>
      </g>
      <path d="M0 116h230v9H0z" fill="#6b3f20" />
      <path d="M0 116h230v2.6H0z" fill="#a06a3c" />
      <path d="M26 125l10 14h6v-14zM188 125v14h6l10-14z" fill="#4f2c14" />
    </svg>
  );
}

function MonthLeaf({ date, locale }: { date: string; locale: Locale }) {
  const first = `${date.slice(0, 7)}-01`;
  const lead = new Date(`${first}T00:00Z`).getUTCDay();
  const [y, m] = date.split('-').map(Number) as [number, number, number];
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const today = Number(date.slice(8));
  return (
    <span className="pp-wall-month">
      <b>{dateWords(date, locale, { month: 'long' })}</b>
      <span>
        {Array.from({ length: lead }, (_, i) => (
          <i key={`e${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => (
          <i
            key={i}
            style={{
              background: PAPERS[(lead + i) % 7]!.ground,
              color: PAPERS[(lead + i) % 7]!.ink,
            }}
            data-today={i + 1 === today || undefined}
          >
            {i + 1}
          </i>
        ))}
      </span>
    </span>
  );
}

const css = (c: readonly number[]) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`;

/** The wall of a Tamil home. Everything in Naazhi hangs here, lit by the hour. */
export function Wall({
  day,
  hour,
  locale,
  padRef,
  paneRef,
  onRiver,
  onSheet,
  onDay,
  yearLeft,
}: {
  day: Day;
  hour: number;
  locale: Locale;
  padRef: Ref<HTMLDivElement>;
  paneRef: Ref<HTMLButtonElement>;
  onRiver: () => void;
  onSheet: () => void;
  onDay: (date: string) => void;
  /** 0..1 of the year still on the pad. */
  yearLeft: number;
}) {
  const t = useTranslations('paper');
  const pinned = usePinned();
  const light = riverLight(hour);
  const kept = pinned.includes(day.date);
  return (
    <div
      className="pp-wall"
      style={
        {
          '--pp-lit': css(light.near),
          '--pp-spill': css(light.sky[3]),
          '--pp-dark': light.stars,
          '--pp-thick': `${3 + yearLeft * 13}px`,
        } as CSSProperties
      }
    >
      <div className="pp-wall-plaster" aria-hidden>
        <i />
        <i />
        <i />
      </div>
      <div className="pp-wall-floor" aria-hidden>
        <DateKolam date={day.date} className="pp-wall-kolam" />
      </div>

      <button ref={paneRef} type="button" className="pp-wall-pane" onClick={onRiver}>
        <i aria-hidden />
        <i aria-hidden />
        <i aria-hidden />
        <span className="pp-tag">{t('openRiver')}</span>
      </button>

      <div ref={padRef} className="pp-wall-pad">
        <i className="pp-wall-cord" aria-hidden />
        <i className="pp-wall-stack" aria-hidden />
      </div>

      <Link href="/learn" className="pp-wall-item pp-wall-learn">
        <OlaiBundle />
        <span className="pp-tag">{t('places.learn')}</span>
      </Link>
      <Link href="/tools" className="pp-wall-item pp-wall-tools">
        <Shelf />
        <span className="pp-tag">{t('places.tools')}</span>
      </Link>
      <Link href="/calendar" className="pp-wall-item pp-wall-cal">
        <MonthLeaf date={day.date} locale={locale} />
        <span className="pp-tag">{t('places.calendar')}</span>
      </Link>

      <div className="pp-wall-pins">
        {pinned.map((date) => (
          <MiniSheet
            key={date}
            date={date}
            locale={locale}
            label={
              dayNames(getDay(date, day.city.id))[0]
                ? pick(dayNames(getDay(date, day.city.id))[0]!, locale)
                : dateWords(date, locale, { month: 'short' })
            }
            onDay={onDay}
          />
        ))}
        <button
          type="button"
          className="pp-wall-keep"
          aria-pressed={kept}
          onClick={() => togglePinned(day.date)}
        >
          <Pin className="size-4" aria-hidden /> {kept ? t('wallView.kept') : t('wallView.keep')}
        </button>
      </div>

      <button type="button" className="pp-wall-back" onClick={onSheet}>
        {t('sheet')}
      </button>
    </div>
  );
}
