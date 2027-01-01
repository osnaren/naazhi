import { cn } from '@naazhi/ui';
import { ASTERISMS } from './star-figures';

export interface NakshatraAsterismProps {
  /** 0-based index (0 = Aswini .. 26 = Revathi). */
  index: number;
  className?: string;
}

/** One of the 27 star groups, in the shape it has in the sky. */
export function NakshatraAsterism({ index, className }: NakshatraAsterismProps) {
  const stars = ASTERISMS[index % ASTERISMS.length]!;
  return (
    <svg viewBox="0 0 120 80" fill="none" aria-hidden className={cn('text-gold-bright', className)}>
      <g stroke="currentColor" strokeOpacity="0.34" strokeWidth="0.9">
        {stars.slice(0, -1).map(([x1, y1], i) => {
          const [x2, y2] = stars[i + 1]!;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>

      {/* A star that stands alone gets its rays. */}
      {stars.length === 1 && (
        <path
          d="M60 14Q61.4 38.6 86 40 61.4 41.4 60 66 58.6 41.4 34 40 58.6 38.6 60 14Z"
          fill="currentColor"
          fillOpacity="0.5"
        />
      )}
      {stars.map(([x, y, r], i) => (
        <g key={i}>
          {r >= 3.2 && <circle cx={x} cy={y} r={r * 2.6} fill="currentColor" fillOpacity="0.14" />}
          <circle cx={x} cy={y} r={r} fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}
