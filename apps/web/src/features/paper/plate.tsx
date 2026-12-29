'use client';

import { useId, useMemo } from 'react';
import { ASTERISMS } from '@/components/illustrations/nakshatra-asterism';
import { cutworkFor, layDigits, tornEdge, type CutDigits } from './cutwork';
import type { Day } from './day';
import { GRAIN } from './grain';

export interface PlateSize {
  readonly w: number;
  readonly h: number;
}

export interface PlateLayout {
  readonly digits: CutDigits;
  readonly moon: { readonly x: number; readonly y: number; readonly r: number };
  readonly stars: { readonly x: number; readonly y: number; readonly s: number };
  /** Left edge of the words beside the number. */
  readonly rail: number;
}

/** Where the number, the moon and the stars are cut, for any size of sheet. */
export function plateLayout(number: number, { w, h }: PlateSize): PlateLayout {
  const wide = w > 640;
  const edge = wide ? w * 0.09 : 20;
  const top = wide ? h * 0.2 : 14;
  const digits = layDigits(number, {
    x: edge,
    y: top,
    w: w * (wide ? 0.6 : 0.63) - edge,
    h: h - top - (wide ? h * 0.2 : 10),
  });
  const rail = wide ? w * 0.68 : Math.max(w * 0.665, digits.x + digits.w + 18);
  const r = wide ? Math.min(w * 0.1, h * 0.085) : Math.min((w - rail - 18) / 2, h * 0.15, 44);
  return {
    digits,
    rail,
    moon: { x: rail + r, y: digits.y + r + 2, r },
    stars: { x: rail - 6, y: digits.y + digits.h * 0.56, s: (r * 2.3) / 120 },
  };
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
  const cut = useMemo(() => cutworkFor(day.look.cutwork, day.date, w, h), [day, w, h]);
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
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y={-head} width={w} height={full}>
          <path d={`M0 ${full}V12L${edge}L${w + 9} 4V${full}Z`} fill="#fff" transform={`translate(0 ${10 - head})`} />
          <g fill="#000" stroke="#000">
            <g transform={cut.prickTransform} fill="none" strokeWidth="2.5" strokeLinecap="round">
              {cut.pricks.map((d, i) => (
                <path key={i} d={d} strokeDasharray="0.01 7.6" vectorEffect="non-scaling-stroke" />
              ))}
            </g>
            <g strokeWidth="0">
              {cut.dots.map((d, i) => (
                <circle key={i} cx={d.x} cy={d.y} r={d.r} />
              ))}
              {cut.shapes.map((d, i) => (
                <path key={i} d={d} />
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
          <rect x={layout.rail - 8} y={digits.y - 6} width={w} height={h} fill="#fff" />
          <g
            transform={`translate(${digits.x} ${digits.y}) scale(${digits.scale})`}
            fill="#000"
          >
            {digits.glyphs.map((g, i) => (
              <path key={i} d={g.d} transform={`translate(${g.x} 0)`} />
            ))}
          </g>
          <circle cx={moon.x} cy={moon.y} r={moon.r} fill="#000" />
        </mask>
        <radialGradient id={`${id}n`} cx="50%" cy="40%" r="75%">
          <stop offset="0" stopColor="#24365f" />
          <stop offset="1" stopColor="#0a1128" />
        </radialGradient>
      </defs>

      {/* What sits behind the small holes; the number itself stays open to the river. */}
      <circle cx={moon.x} cy={moon.y} r={moon.r + 1} fill={`url(#${id}n)`} />
      <circle cx={moon.x} cy={moon.y} r={moon.r * 0.8} fill="#4a5a80" opacity="0.5" />
      <path d={moonPath(day.reading.lunarPhase, moon.x, moon.y, moon.r * 0.8)} fill="#fff3d6" />

      <g className="pp-cut">
        <g mask={`url(#${id}m)`}>
          <rect x="0" y={-head} width={w} height={full} className="pp-pigment" />
          <rect x="0" y={-head} width={w} height={full} fill={`url(#${id}g)`} />
        </g>
      </g>

      {/* The star of the day, pricked in its own shape with the night's light behind. */}
      <g transform={`translate(${stars.x} ${stars.y}) scale(${stars.s})`} className="pp-star-light">
        <polyline points={asterism.map(([x, y]) => `${x},${y}`).join(' ')} />
        {asterism.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r * 1.7} style={{ animationDelay: `${i * -1.3}s` }} />
        ))}
      </g>
    </svg>
  );
}
