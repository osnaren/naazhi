import { ASTERISMS } from '@/components/illustrations/star-figures';

const WAY = { x1: 66, y1: 112, cx: 180, cy: 236, x2: 294, y2: 112 };
const at = (t: number) => ({
  x: (1 - t) ** 2 * WAY.x1 + 2 * t * (1 - t) * WAY.cx + t * t * WAY.x2,
  y: (1 - t) ** 2 * WAY.y1 + 2 * t * (1 - t) * WAY.cy + t * t * WAY.y2,
});
/** Faint stars behind, always in the same places. */
const FIELD = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 97.3) % 360,
  y: (i * i * 31.7 + i * 11) % 214,
  r: 0.5 + ((i * 7) % 5) * 0.16,
}));

function Group({ index, x }: { index: number; x: number }) {
  const stars = ASTERISMS[index]!;
  return (
    <g transform={`translate(${x} 18)`}>
      <polyline points={stars.map(([sx, sy]) => `${sx},${sy}`).join(' ')} />
      {stars.map(([sx, sy, r], i) => (
        <g key={i}>
          <circle cx={sx} cy={sy} r={r * 3.2} className="pt-glow" />
          <circle cx={sx} cy={sy} r={r * 1.15} />
        </g>
      ))}
    </g>
  );
}

/**
 * The two birth stars as they stand in the sky, and the way the Moon walks from one to the other. An
 * elder counts the same stars on their fingers.
 */
export function PairSky({
  bride,
  groom,
  count,
  words,
}: {
  /** Places among the 27, from 0. */
  bride: number;
  groom: number;
  count: number;
  words: { readonly bride: string; readonly groom: string; readonly count: string };
}) {
  return (
    <div className="pt-sky" key={`${bride}-${groom}`}>
      <svg viewBox="0 0 360 206" aria-hidden>
        <g className="pt-field">
          {FIELD.map((f, i) => (
            <circle key={i} cx={f.x} cy={f.y} r={f.r} />
          ))}
        </g>
        <Group index={bride} x={6} />
        <Group index={groom} x={234} />
        {count > 1 &&
          Array.from({ length: count }, (_, i) => {
            const p = at(i / (count - 1));
            const end = i === 0 || i === count - 1;
            return (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={end ? 4.6 : 2.4}
                className={i === 0 ? 'pt-from' : end ? 'pt-to' : 'pt-step'}
                style={{ animationDelay: `${Math.round((i / count) * 900)}ms` }}
              />
            );
          })}
      </svg>
      <p className="pt-number">
        <b>{count}</b>
        <span>{words.count}</span>
      </p>
      <p className="pt-under">
        <span>{words.bride}</span>
        <span>{words.groom}</span>
      </p>
    </div>
  );
}
