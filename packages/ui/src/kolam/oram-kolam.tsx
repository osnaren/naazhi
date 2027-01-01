import { makeOramFrieze, type OramVariant } from '@naazhi/kolam';
import type { SVGAttributes } from 'react';
import { cn } from '../lib/cn';

export interface OramKolamProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
  variant?: OramVariant;
  repeats?: number;
  weight?: number;
}

const f = (v: number) => String(Math.round(v * 100) / 100);

/**
 * Horizontal running Tamil border kolam (Oram / Sangili / Thoranam) with finished start and end
 * finials so no loop is ever clipped at an edge.
 */
export function OramKolam({
  variant = 'sangili',
  repeats = 14,
  weight = 0.09,
  className,
  ...props
}: OramKolamProps) {
  const frieze = makeOramFrieze(variant, repeats);
  const s = 18;
  const w = frieze.width * s;
  const h = frieze.height * s;
  return (
    <svg
      viewBox={`0 0 ${f(w)} ${f(h)}`}
      fill="none"
      aria-hidden
      className={cn('nz-oram-kolam', className)}
      {...props}
    >
      <g fill="currentColor" opacity="0.9">
        {frieze.dots.map((d, i) => (
          <circle key={i} cx={f(d.x * s)} cy={f(d.y * s)} r={f(weight * s * 1.1)} />
        ))}
      </g>
      <g
        stroke="currentColor"
        strokeWidth={f(weight * s)}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {frieze.strands.map((st, i) => {
          const closed =
            st.points.length > 2 &&
            st.points[0]!.x === st.points.at(-1)!.x &&
            st.points[0]!.y === st.points.at(-1)!.y;
          const d = `M${st.points.map((p) => `${f(p.x * s)} ${f(p.y * s)}`).join('L')}${closed ? 'Z' : ''}`;
          return <path key={i} d={d} />;
        })}
      </g>
    </svg>
  );
}
