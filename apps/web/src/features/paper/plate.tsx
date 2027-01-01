'use client';

import { useId, useMemo } from 'react';
import { ASTERISMS } from '@/components/illustrations/star-figures';
import { prickedKolam, layDigits, tornEdge, type CutDigits } from './cutwork';
import type { Day } from './day';
import { GRAIN } from '@/components/layout/textures';

export interface PlateSize {
  readonly w: number;
  readonly h: number;
  /** The part of the width that holds the number and what stands beside it. All of it, if unset. */
  readonly area?: number;
}

/** The space words need beside the number: two lines under the moon, two under the star. */
const RAIL_LINES = 40;

export interface PlateLayout {
  readonly digits: CutDigits;
  readonly moon: { readonly x: number; readonly y: number; readonly r: number };
  /** Null where the sheet is too short for a picture of the star above its name. */
  readonly stars: { readonly x: number; readonly y: number; readonly s: number } | null;
  /** Where the star's name begins. */
  readonly starWords: number;
  /** Left edge of the words beside the number. */
  readonly rail: number;
}

/** Where the number, the moon and the stars are cut, for any size of sheet. */
export function plateLayout(number: number, size: PlateSize): PlateLayout {
  const { h } = size;
  const w = size.area ?? size.w;
  const edge = w >= 600 ? 36 : 20;
  const digits = layDigits(number, { x: edge, y: 14, w: w * 0.635 - edge, h: h - 24 });
  const rail = Math.round(Math.max(w * 0.665, digits.x + digits.w + 18));
  const most = Math.min((w - rail - 16) / 2, w * 0.115);
  // Moon, its two lines, the star's picture (1.42 times the moon's radius), its two lines.
  const withStar = (h - 24 - RAIL_LINES * 2 - 16) / 3.42;
  const r = Math.max(
    9,
    Math.min(most, withStar >= 19 ? withStar : (h - 24 - RAIL_LINES * 2 - 12) / 2),
  );
  const moon = { x: rail + r, y: 16 + r, r };
  const free = moon.y + r + RAIL_LINES + 8;
  const s = (r * 2.3) / 120;
  // The star stands with the foot of the number when there is room to spare.
  const top = Math.max(free, Math.min(digits.y + digits.h * 0.54, h - 12 - RAIL_LINES - s * 74));
  const stars = withStar >= 19 ? { x: rail - 6, y: top, s } : null;
  return { digits, rail, moon, stars, starWords: stars ? top + s * 74 : free };
}

/** The lit part of the moon, as a path. Phase 0 is new, 0.5 is full. */
export function moonPath(phase: number, x: number, y: number, r: number): string {
  const waxing = phase <= 0.5;
  const k = Math.cos(phase * Math.PI * 2);
  const outer = waxing ? 1 : 0;
  const inner = waxing === k > 0 ? 0 : 1;
  const rx = Math.max(0.01, Math.abs(k) * r);
  return `M${x} ${y - r}A${r} ${r} 0 0 ${outer} ${x} ${y + r}A${rx} ${r} 0 0 ${inner} ${x} ${y - r}Z`;
}

/** The top of the sheet: coloured paper with the date, moon and star cut out of it. */
export function Plate({
  day,
  size,
  layout,
  head,
}: {
  day: Day;
  size: PlateSize;
  layout: PlateLayout;
  /** Paper above the number, for the weekday and controls. Its top edge is torn. */
  head: number;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const { w, h } = size;
  const { digits, moon, stars } = layout;
  const cut = useMemo(
    () => prickedKolam(day.date, day.look.days.length > 0, digits),
    [day, digits],
  );
  const edge = useMemo(() => tornEdge(day.date, w, 6), [day.date, w]);
  const asterism = ASTERISMS[day.reading.nakshatram.index] ?? [];
  const full = h + head;

  return (
    <svg
      className="pp-plate"
      width={w}
      height={full}
      viewBox={`0 ${-head} ${w} ${full}`}
      aria-hidden
      focusable="false"
    >
      <defs>
        <pattern id={`${id}g`} width="320" height="320" patternUnits="userSpaceOnUse">
          <image href={GRAIN} width="320" height="320" />
        </pattern>
        {/* The kolam keeps to the number's own part of the paper, never under a word. */}
        <clipPath id={`${id}p`}>
          <rect x="0" y="0" width={layout.rail - 8} height={h} />
        </clipPath>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y={-head} width={w} height={full}>
          <path
            d={`M0 ${full}V12L${edge}L${w + 9} 4V${full}Z`}
            fill="#fff"
            transform={`translate(0 ${10 - head})`}
          />
          <g fill="#000" stroke="#000" clipPath={`url(#${id}p)`}>
            <g fill="none" strokeWidth="2.9" strokeLinecap="round">
              {cut.pricks.map((d, i) => (
                <path key={i} d={d} strokeDasharray="0.01 7.6" />
              ))}
            </g>
            <g strokeWidth="0">
              {cut.dots.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r={d.r} />
              ))}
            </g>
          </g>
          {/* A band of whole paper keeps the kolam clear of the number and the words beside it. */}
          <g
            transform={`translate(${digits.x} ${digits.y}) scale(${digits.scale})`}
            fill="#fff"
            stroke="#fff"
            strokeWidth={9 / digits.scale}
            strokeLinejoin="round"
          >
            {digits.glyphs.map((g, i) => (
              <path key={i} d={g.d} transform={`translate(${g.x} 0)`} />
            ))}
          </g>
          <g transform={`translate(${digits.x} ${digits.y}) scale(${digits.scale})`} fill="#000">
            {digits.glyphs.map((g, i) => (
              <path key={i} d={g.d} transform={`translate(${g.x} 0)`} />
            ))}
          </g>
          <circle cx={moon.x} cy={moon.y} r={moon.r} fill="#000" />
        </mask>
        <radialGradient id={`${id}n`} cx="45%" cy="35%" r="75%">
          <stop offset="0" stopColor="#1b2a52" />
          <stop offset="1" stopColor="#080d20" />
        </radialGradient>
        <clipPath id={`${id}mc`}>
          <circle cx={moon.x} cy={moon.y} r={moon.r * 0.84} />
        </clipPath>
        <mask id={`${id}ml`} maskUnits="userSpaceOnUse">
          <rect
            x={moon.x - moon.r}
            y={moon.y - moon.r}
            width={moon.r * 2}
            height={moon.r * 2}
            fill="#000"
          />
          <path
            d={moonPath(day.reading.lunarPhase, moon.x, moon.y, moon.r * 0.84)}
            fill="#fff"
            filter={`url(#${id}mb)`}
          />
        </mask>
        <filter id={`${id}mb`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.35" />
        </filter>
        <radialGradient id={`${id}ms`} cx="38%" cy="32%" r="70%">
          <stop offset="0" stopColor="#fff9e8" stopOpacity="0.18" />
          <stop offset="72%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#050816" stopOpacity="0.55" />
        </radialGradient>
      </defs>

      {/* Photographic phase-lit lunar aperture inside the circular cut-out hole. */}
      <circle cx={moon.x} cy={moon.y} r={moon.r + 1.5} fill={`url(#${id}n)`} />
      <g clipPath={`url(#${id}mc)`}>
        <image
          href="/textures/planets/moon-face.webp"
          x={moon.x - moon.r * 0.86}
          y={moon.y - moon.r * 0.86}
          width={moon.r * 1.72}
          height={moon.r * 1.72}
          preserveAspectRatio="xMidYMid slice"
          opacity="0.24"
        />
        <image
          href="/textures/planets/moon-face.webp"
          x={moon.x - moon.r * 0.86}
          y={moon.y - moon.r * 0.86}
          width={moon.r * 1.72}
          height={moon.r * 1.72}
          preserveAspectRatio="xMidYMid slice"
          mask={`url(#${id}ml)`}
        />
        <circle cx={moon.x} cy={moon.y} r={moon.r * 0.84} fill={`url(#${id}ms)`} />
      </g>

      <g className="pp-cut">
        <g mask={`url(#${id}m)`}>
          <rect x="0" y={-head} width={w} height={full} className="pp-pigment" />
          <rect x="0" y={-head} width={w} height={full} fill={`url(#${id}g)`} />
        </g>
      </g>

      {/* The star of the day, pricked in its own shape with the night's light behind. */}
      {stars && (
        <g
          transform={`translate(${stars.x} ${stars.y}) scale(${stars.s})`}
          className="pp-star-light"
        >
          {asterism.length === 1 && (
            <path
              fill="#fff0c2"
              opacity="0.6"
              d="M60 8Q61.8 38.2 92 40 61.8 41.8 60 72 58.2 41.8 28 40 58.2 38.2 60 8Z"
            />
          )}
          <polyline points={asterism.map(([x, y]) => `${x},${y}`).join(' ')} />
          {asterism.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r * 1.7} style={{ animationDelay: `${i * -1.3}s` }} />
          ))}
        </g>
      )}
    </svg>
  );
}
