import type { Ref, SVGAttributes } from 'react';
import { makeKolam, strandPath } from '@naazhi/kolam';
import { cn } from '../lib/cn';

export interface KolamProps extends SVGAttributes<SVGSVGElement> {
  /** Adds the `kolam-draw` class so motion code can draw it when it comes into view. */
  draw?: boolean;
  ref?: Ref<SVGSVGElement>;
}

const SMALL = makeKolam({ shape: 'diamond', rings: 1, seed: 3 });

/** The smallest whole kolam: five dots and the line around them. */
export function Kolam({ draw, className, ...props }: KolamProps) {
  const half = (SMALL.reach + 0.12) * 20;
  return (
    <svg
      viewBox={`${-half} ${-half} ${half * 2} ${half * 2}`}
      fill="none"
      aria-hidden
      className={cn('text-kolam', draw && 'kolam-draw', className)}
      {...props}
    >
      {SMALL.dots.map((d, i) => (
        <circle key={i} cx={d.x * 20} cy={d.y * 20} r="1.9" fill="currentColor" />
      ))}
      {SMALL.strands.map((s, i) => (
        <path
          key={i}
          d={strandPath(s, 20)}
          pathLength={1}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
