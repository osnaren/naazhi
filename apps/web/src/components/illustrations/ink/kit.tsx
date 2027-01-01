import type { ReactNode } from 'react';

/** The four colours a leaf painter had: lamp black, red earth, turmeric and indigo, and a leaf green. */
export const INK = {
  line: '#2b1408',
  red: '#a8402a',
  gold: '#e3a524',
  blue: '#31407c',
  green: '#64793a',
  pale: '#fff4d3',
} as const;

const r1 = (n: number) => Math.round(n * 10) / 10;

/** A point on a circle. 0 degrees is up, and the angle grows the way a clock turns. */
export const on = (cx: number, cy: number, r: number, deg: number): readonly [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r1(cx + Math.cos(a) * r), r1(cy + Math.sin(a) * r)];
};

export const line = (points: readonly (readonly [number, number])[], closed = false) =>
  `M${points.map((p) => p.join(' ')).join('L')}${closed ? 'Z' : ''}`;

/** Short strokes out of a circle, such as the minutes round a clock. */
export const ticks = (cx: number, cy: number, from: number, to: number, n: number, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const deg = turn + (i * 360) / n;
    return line([on(cx, cy, from, deg), on(cx, cy, to, deg)]);
  }).join('');

/** Shading as an engraver does it: lines side by side across a disc, over the part that is turned away. */
export function hatch(
  cx: number,
  cy: number,
  r: number,
  turn = 45,
  gap = 4,
  from = 0.1,
  to = 0.94,
) {
  const a = (turn * Math.PI) / 180;
  const [ux, uy, vx, vy] = [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)];
  let d = '';
  for (let o = from * r; o < to * r; o += gap) {
    const half = Math.sqrt(r * r - o * o);
    // The further round the disc, the longer the stroke, so the edge comes out darkest.
    const start = half * (1 - (0.5 + (o / r) * 0.5) * 1.3);
    d += `M${r1(cx + ux * o + vx * Math.max(-half, start))} ${r1(cy + uy * o + vy * Math.max(-half, start))}L${r1(cx + ux * o + vx * half)} ${r1(cy + uy * o + vy * half)}`;
  }
  return d;
}

/** Colour first and line over it, a hair out of place, the way two printing blocks never quite meet. */
export function Block({
  d,
  fill,
  line: stroke = true,
}: {
  d: string;
  fill: string;
  line?: boolean;
}) {
  return (
    <>
      <path d={d} fill={fill} transform="translate(2.4 2)" stroke="none" />
      {stroke && <path d={d} />}
    </>
  );
}

const round = (cx: number, cy: number, r: number) =>
  `M${r1(cx - r)} ${r1(cy)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(r * 2)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-r * 2)} 0Z`;
export const circle = round;

export type DiscKind =
  'suriyan' | 'chandran' | 'sevvai' | 'budhan' | 'guru' | 'sukran' | 'sani' | 'rahu' | 'kethu';

/** One of the nine, drawn as light in the sky and never as a figure. */
export function Disc({ kind, x, y, r }: { kind: DiscKind; x: number; y: number; r: number }) {
  const shade = <path d={hatch(x, y, r, 40, Math.max(2.6, r / 7))} className="ink-fine" />;
  switch (kind) {
    case 'suriyan':
      return (
        <g>
          {Array.from({ length: 24 }, (_, i) => {
            const deg = i * 15;
            const long = i % 2 === 0;
            return (
              <path
                key={i}
                d={line(
                  [
                    on(x, y, r * 1.12, deg - 5),
                    on(x, y, r * (long ? 1.62 : 1.36), deg),
                    on(x, y, r * 1.12, deg + 5),
                  ],
                  true,
                )}
                fill={long ? INK.red : INK.gold}
                className="ink-fine"
              />
            );
          })}
          <Block d={round(x, y, r)} fill={INK.gold} />
          <path d={round(x, y, r * 0.74)} className="ink-fine" />
          <path d={ticks(x, y, r * 0.78, r * 0.94, 36)} className="ink-fine" />
        </g>
      );
    case 'chandran':
      return (
        <g>
          <Block d={round(x, y, r)} fill={INK.pale} />
          <path
            d={`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}A${r * 1.25} ${r * 1.25} 0 0 0 ${x} ${y - r}Z`}
            fill={INK.line}
            stroke="none"
          />
          <path d={hatch(x, y, r, 0, Math.max(2.4, r / 8), -0.25, 0.3)} className="ink-fine" />
        </g>
      );
    case 'sevvai':
      return (
        <g>
          <Block d={round(x, y, r)} fill={INK.red} />
          {shade}
        </g>
      );
    case 'budhan':
      return (
        <g>
          <Block d={round(x, y, r)} fill={INK.green} />
          {shade}
        </g>
      );
    case 'guru':
      return (
        <g>
          <Block d={round(x, y, r)} fill={INK.gold} />
          {[-0.62, -0.36, -0.1, 0.2, 0.5, 0.74].map((at, i) => {
            const half = Math.sqrt(1 - at * at) * r;
            return (
              <path
                key={at}
                d={`M${r1(x - half)} ${r1(y + at * r)}q${r1(half)} ${r1(r * 0.16)} ${r1(half * 2)} 0`}
                strokeWidth={i % 2 ? 1.2 : r / 9}
                stroke={i % 2 ? INK.line : INK.red}
              />
            );
          })}
        </g>
      );
    case 'sukran':
      return (
        <g>
          <path d={ticks(x, y, r * 1.18, r * 1.42, 16)} className="ink-fine" />
          <Block d={round(x, y, r)} fill={INK.pale} />
          {shade}
        </g>
      );
    case 'sani':
      return (
        <g>
          <Block d={round(x, y, r)} fill={INK.blue} />
          {shade}
          <g transform={`rotate(-16 ${x} ${y})`}>
            <path
              d={`M${r1(x - r * 0.96)} ${r1(y - r * 0.1)}C${r1(x - r * 2.3)} ${r1(y + r * 0.1)} ${r1(x - r * 1.3)} ${r1(y + r * 0.56)} ${x} ${r1(y + r * 0.52)}S${r1(x + r * 2.3)} ${r1(y + r * 0.1)} ${r1(x + r * 0.96)} ${r1(y - r * 0.1)}`}
              strokeWidth={r / 4.4}
              stroke={INK.line}
            />
            <path
              d={`M${r1(x - r * 0.96)} ${r1(y - r * 0.1)}C${r1(x - r * 2.3)} ${r1(y + r * 0.1)} ${r1(x - r * 1.3)} ${r1(y + r * 0.56)} ${x} ${r1(y + r * 0.52)}S${r1(x + r * 2.3)} ${r1(y + r * 0.1)} ${r1(x + r * 0.96)} ${r1(y - r * 0.1)}`}
              strokeWidth={r / 9}
              stroke={INK.gold}
            />
          </g>
        </g>
      );
    case 'rahu':
      return (
        <g>
          <path d={ticks(x, y, r * 1.16, r * 1.5, 28)} className="ink-fine" />
          <path d={round(x, y, r)} fill={INK.line} />
          <path
            d={`M${r1(x - r * 0.62)} ${r1(y - r * 0.5)}A${r1(r * 0.8)} ${r1(r * 0.8)} 0 0 1 ${r1(x + r * 0.5)} ${r1(y - r * 0.62)}`}
            stroke={INK.gold}
            strokeWidth={r / 10}
          />
        </g>
      );
    default:
      return (
        <g>
          {[-0.5, 0, 0.5].map((at) => (
            <path
              key={at}
              d={`M${r1(x + r * 0.8)} ${r1(y + at * r)}q${r1(r * 0.5)} ${r1(-r * 0.42)} ${r1(r)} 0t${r1(r)} 0`}
            />
          ))}
          <Block d={round(x, y, r)} fill={INK.red} />
          <path d={ticks(x, y, r * 0.3, r * 0.72, 12)} className="ink-fine" />
        </g>
      );
  }
}

/** A coconut palm, `h` tall, leaning by `lean`. */
export function Palm({ x, y, h, lean = 0 }: { x: number; y: number; h: number; lean?: number }) {
  const top = [x + lean, y - h] as const;
  const w = h * 0.028;
  const fronds = [-168, -140, -112, -78, -48, -20, 8, 34, 176, 150];
  return (
    <g>
      <path
        d={`M${r1(x - w * 1.5)} ${y}Q${r1(x)} ${r1(y - h * 0.5)} ${r1(top[0] - w * 0.7)} ${r1(top[1])}H${r1(top[0] + w * 0.7)}Q${r1(x + w * 2)} ${r1(y - h * 0.5)} ${r1(x + w * 1.5)} ${y}Z`}
        fill={INK.red}
      />
      <path
        d={Array.from({ length: 9 }, (_, i) => {
          const t = (i + 1) / 10;
          const cx = (1 - t) ** 2 * x + 2 * t * (1 - t) * (x + w) + t * t * top[0];
          return `M${r1(cx - w)} ${r1(y - h * t)}h${r1(w * 2)}`;
        }).join('')}
        className="ink-fine"
      />
      {fronds.map((deg) => {
        const a = (deg * Math.PI) / 180;
        const len = h * 0.42;
        const end = [top[0] + Math.cos(a) * len, top[1] + Math.sin(a) * len * 0.62 + len * 0.3];
        const mid = [
          top[0] + Math.cos(a) * len * 0.6,
          top[1] + Math.sin(a) * len * 0.62 - len * 0.12,
        ];
        const at = (t: number) =>
          [0, 1].map(
            (k) => (1 - t) ** 2 * top[k]! + 2 * t * (1 - t) * mid[k]! + t * t * end[k]!,
          ) as [number, number];
        let leaflets = '';
        for (let t = 0.16; t < 1; t += 0.1) {
          const [px, py] = at(t);
          const reach = len * 0.24 * (1 - Math.abs(t - 0.45));
          leaflets += `M${r1(px)} ${r1(py)}l${r1(Math.cos(a) * reach * 0.5 - reach * 0.18)} ${r1(reach)}`;
          leaflets += `M${r1(px)} ${r1(py)}l${r1(Math.cos(a) * reach * 0.7)} ${r1(reach * 0.45)}`;
        }
        return (
          <g key={deg} stroke={INK.line}>
            <path d={leaflets} stroke={INK.green} strokeWidth="2.6" />
            <path
              d={`M${r1(top[0])} ${r1(top[1])}Q${r1(mid[0]!)} ${r1(mid[1]!)} ${r1(end[0]!)} ${r1(end[1]!)}`}
            />
          </g>
        );
      })}
      {[-1, 0.2, 1.2].map((at) => (
        <circle
          key={at}
          cx={r1(top[0] + at * w * 1.5)}
          cy={r1(top[1] + w * 1.6)}
          r={r1(w * 1.3)}
          fill={INK.gold}
        />
      ))}
    </g>
  );
}

/** A tiled house with its raised porch, `w` wide, standing on `y`. */
export function House({ x, y, w }: { x: number; y: number; w: number }) {
  const h = w * 0.36;
  const roof = w * 0.24;
  const top = y - h - roof;
  const pillars = [0.1, 0.3, 0.7, 0.9];
  return (
    <g>
      <Block d={`M${x} ${r1(y - h)}h${w}v${r1(h)}h${-w}Z`} fill={INK.pale} />
      <Block
        d={`M${r1(x - w * 0.07)} ${r1(y - h)}L${r1(x + w * 0.1)} ${r1(top)}H${r1(x + w * 0.9)}L${r1(x + w * 1.07)} ${r1(y - h)}Z`}
        fill={INK.red}
      />
      {/* Rows of half-round tiles. */}
      <path
        className="ink-fine"
        d={[0.25, 0.5, 0.75, 1]
          .map((t) => {
            const left = x + w * 0.1 - w * 0.17 * t;
            const across = w * 0.8 + w * 0.34 * t;
            const n = Math.round(across / (w * 0.062));
            const step = across / n;
            return `M${r1(left)} ${r1(top + roof * t)}${Array.from({ length: n }, () => `q${r1(step / 2)} ${r1(step * 0.6)} ${r1(step)} 0`).join('')}`;
          })
          .join('')}
      />
      <Block
        d={`M${r1(x + w * 0.43)} ${y}v${r1(-h * 0.72)}h${r1(w * 0.14)}v${r1(h * 0.72)}Z`}
        fill={INK.blue}
      />
      <path d={`M${r1(x + w * 0.5)} ${y}v${r1(-h * 0.72)}`} className="ink-fine" />
      {pillars.map((p) => (
        <path
          key={p}
          d={`M${r1(x + w * p - w * 0.018)} ${r1(y - h)}h${r1(w * 0.036)}l${r1(-w * 0.008)} ${r1(h * 0.78)}h${r1(-w * 0.02)}Z`}
          fill={INK.gold}
        />
      ))}
      <Block
        d={`M${r1(x - w * 0.02)} ${y}v${r1(-h * 0.22)}h${r1(w * 0.4)}v${r1(h * 0.22)}ZM${r1(x + w * 0.62)} ${y}v${r1(-h * 0.22)}h${r1(w * 0.4)}v${r1(h * 0.22)}Z`}
        fill={INK.red}
      />
    </g>
  );
}

/** A drawing cut into the leaf with a stylus and rubbed with lamp black. */
export function InkPlate({ children, height = 300 }: { children: ReactNode; height?: number }) {
  return (
    <svg viewBox={`0 0 640 ${height}`} className="ink" aria-hidden>
      <defs>
        {/* A hand is never as steady as a ruler. */}
        <filter id="ink-hand" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="3.4" />
        </filter>
      </defs>
      <g filter="url(#ink-hand)">{children}</g>
    </svg>
  );
}
