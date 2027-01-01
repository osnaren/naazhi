import {
  hashText,
  kolamForContext,
  kolamForDate,
  makeKolamByFamily,
  strandPath,
  type Kolam,
  type KolamContext,
  type KolamFamily,
  type RichKolam,
} from '@naazhi/kolam';
import type { SVGAttributes } from 'react';
import { cn } from '../lib/cn';

export interface DateKolamProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
  /** A date, or any word that should always give the same kolam. */
  date?: string;
  special?: boolean;
  kolam?: Kolam | RichKolam;
  /** Optional explicit Tamil kolam family override. */
  family?: KolamFamily;
  /** Optional semantic placement context so two places never repeat the exact same kolam. */
  context?: KolamContext;
  /** Root number (1–9) when context is 'numerology'. */
  rootNumber?: number;
  /** Draw traditional red kaavi outer strokes when the family provides them. */
  kaavi?: boolean;
  /** Draw marigold/kumkum accent dots when the family provides them. */
  accents?: boolean;
  /** Show pulli guide dots (default true). */
  showDots?: boolean;
  /** `draw` traces it once, `loop` keeps drawing it again, for waiting. */
  motion?: 'none' | 'draw' | 'loop';
  /** Line width, as a share of the space between two dots. */
  weight?: number;
}

const isRich = (k: Kolam | RichKolam): k is RichKolam => 'family' in k;

/** The kolam of a date, name or context, rendered cleanly in currentColor (+ optional kaavi). */
/** Rounded, so the server and the browser write the very same picture. */
const at = (v: number) => Math.round(v * 2000) / 100;

export function DateKolam({
  date = 'naazhi',
  special = false,
  kolam,
  family,
  context,
  rootNumber,
  kaavi = false,
  accents = false,
  showDots = true,
  motion = 'none',
  weight = 0.085,
  className,
  ...props
}: DateKolamProps) {
  const resolved: Kolam | RichKolam =
    kolam ??
    (family
      ? makeKolamByFamily(family, hashText(`${family}:${date}`))
      : context
        ? kolamForContext(context, date, { special, rootNumber })
        : kolamForDate(date, special));

  const half = (resolved.reach + weight + 0.12) * 20;
  let before = 0;
  const rich = isRich(resolved) ? resolved : null;

  return (
    <svg
      viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`}
      fill="none"
      aria-hidden
      className={cn('nz-kolam', className)}
      data-motion={motion === 'none' ? undefined : motion}
      {...props}
    >
      {kaavi && rich?.kaavi && (
        <g
          stroke="#c94b30"
          strokeWidth={weight * 26}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.78}
        >
          {rich.kaavi.map((s, i) => (
            <path key={`k-${i}`} d={strandPath(s, 20)} />
          ))}
        </g>
      )}
      {showDots && (
        <g fill="currentColor" className="nz-kolam-dots">
          {resolved.dots.map((d, i) => (
            <circle key={i} cx={at(d.x)} cy={at(d.y)} r={weight * 19} />
          ))}
        </g>
      )}
      <g
        stroke="currentColor"
        strokeWidth={weight * 20}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {resolved.strands.map((s, i) => {
          const share = s.length / Math.max(0.001, resolved.length);
          const style = {
            '--from': before.toFixed(3),
            '--share': share.toFixed(3),
          } as React.CSSProperties;
          before += share;
          return <path key={i} d={strandPath(s, 20)} pathLength={1} style={style} />;
        })}
      </g>
      {accents && rich?.accents && (
        <g fill="#ffb63d">
          {rich.accents.map((p, i) => (
            <circle key={`a-${i}`} cx={at(p.x)} cy={at(p.y)} r={weight * 32} />
          ))}
        </g>
      )}
    </svg>
  );
}
