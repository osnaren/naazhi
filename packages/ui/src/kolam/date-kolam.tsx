import { kolamForDate, strandPath, type Kolam } from '@naazhi/kolam';
import type { SVGAttributes } from 'react';
import { cn } from '../lib/cn';

export interface DateKolamProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
  /** A date, or any word that should always give the same kolam. */
  date?: string;
  special?: boolean;
  kolam?: Kolam;
  /** `draw` traces it once, `loop` keeps drawing it again, for waiting. */
  motion?: 'none' | 'draw' | 'loop';
  /** Line width, as a share of the space between two dots. */
  weight?: number;
}

/** The kolam of a date, in the current text colour. */
export function DateKolam({
  date = 'naazhi',
  special = false,
  kolam = kolamForDate(date, special),
  motion = 'none',
  weight = 0.085,
  className,
  ...props
}: DateKolamProps) {
  const half = (kolam.reach + weight) * 20;
  let before = 0;
  return (
    <svg
      viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`}
      fill="none"
      aria-hidden
      className={cn('nz-kolam', className)}
      data-motion={motion === 'none' ? undefined : motion}
      {...props}
    >
      <g fill="currentColor" className="nz-kolam-dots">
        {kolam.dots.map((d, i) => (
          <circle key={i} cx={d.x * 20} cy={d.y * 20} r={weight * 19} />
        ))}
      </g>
      <g
        stroke="currentColor"
        strokeWidth={weight * 20}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kolam.strands.map((s, i) => {
          const share = s.length / kolam.length;
          const style = {
            '--from': before.toFixed(3),
            '--share': share.toFixed(3),
          } as React.CSSProperties;
          before += share;
          return <path key={i} d={strandPath(s, 20)} pathLength={1} style={style} />;
        })}
      </g>
    </svg>
  );
}
