/** The things on the floor of the tools page. One lamp lights them all, from the upper left. */

const Brass = ({ id }: { id: string }) => (
  <linearGradient id={id} x1="0" x2="1">
    <stop offset="0" stopColor="#7a4e1e" />
    <stop offset=".3" stopColor="#e7bd63" />
    <stop offset=".5" stopColor="#fff0c4" />
    <stop offset=".72" stopColor="#c08a35" />
    <stop offset="1" stopColor="#6b4117" />
  </linearGradient>
);

const Shade = ({ rx = 62 }: { rx?: number }) => (
  <ellipse cx="104" cy="134" rx={rx} ry="9" fill="#2c0a06" opacity=".5" />
);

/** The old water clock: a small bowl with a hole, filling as it floats. */
export function WaterClock() {
  return (
    <svg viewBox="0 0 200 150" aria-hidden>
      <defs>
        <linearGradient id="t-copper" x1="0" x2="1">
          <stop offset="0" stopColor="#5c2612" />
          <stop offset=".3" stopColor="#ec9a64" />
          <stop offset=".46" stopColor="#ffd2a8" />
          <stop offset="1" stopColor="#5c2612" />
        </linearGradient>
        <Brass id="t-brass-a" />
      </defs>
      <Shade rx={78} />
      <path d="M30 62q2 70 70 72 68-2 70-72z" fill="url(#t-copper)" />
      <path d="M46 96q14 30 50 32" fill="none" stroke="#ffe4c8" strokeWidth="2" opacity=".4" />
      <ellipse cx="100" cy="62" rx="70" ry="17" fill="#4a1d0d" />
      <ellipse cx="100" cy="66" rx="63" ry="13" fill="#3f7f92" />
      <path
        d="M44 64q30-7 60-3M96 74q30 2 52-5"
        fill="none"
        stroke="#c9eef2"
        strokeWidth="1.6"
        opacity=".7"
      />
      <g className="nz-float">
        <path d="M80 62q2 17 22 17t22-17z" fill="url(#t-brass-a)" />
        <ellipse cx="102" cy="62" rx="22" ry="5.4" fill="#6b4117" />
        <ellipse cx="102" cy="63.4" rx="17" ry="3.6" fill="#8fd0d8" />
      </g>
    </svg>
  );
}

/** Letters chalked on a child's slate, being counted. */
export function CountingSlate({ letter }: { letter: string }) {
  return (
    <svg viewBox="0 0 200 150" aria-hidden>
      <Shade rx={74} />
      <g transform="rotate(-4 100 80)">
        <rect x="38" y="14" width="124" height="116" rx="5" fill="#8a5630" />
        <path d="M38 18q0-4 5-4h114q5 0 5 4l-6 5H44z" fill="#b97e4a" />
        <rect x="47" y="23" width="106" height="98" fill="#1f2b2a" />
        <text x="72" y="82" fontSize="46" fontWeight="600" fill="#f5f2e6" textAnchor="middle">
          {letter}
        </text>
        <path
          d="M96 66h14M104 60l7 6-7 6"
          fill="none"
          stroke="#ffd27a"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="133" y="84" fontSize="50" fontWeight="700" fill="#ffd27a" textAnchor="middle">
          5
        </text>
        <path
          d="M58 102h42M58 110h26"
          stroke="#f5f2e6"
          strokeWidth="2"
          opacity=".5"
          strokeLinecap="round"
        />
      </g>
      <path d="M150 128l26-9 3 5-26 9z" fill="#fbf7ea" />
    </svg>
  );
}

/** The square chart on a palm leaf, with cowries for the grahas. */
export function ChartBoard() {
  return (
    <svg viewBox="0 0 200 150" aria-hidden>
      <Shade rx={76} />
      <path d="M34 108L58 24h92l22 84z" fill="#b88b4c" />
      <path d="M34 104L58 20h92l22 84z" fill="#ecd9ad" />
      <g fill="none" stroke="#5a3514" strokeWidth="1.8">
        <path d="M48 96L66 28h76l17 68zM52.6 79H155M61.6 45h85M72 96l11.6-68M136 96l-12.6-68" />
        <path d="M104 96V79M104 45V28M57 62h20M130 62h20" />
      </g>
      <path d="M78 78.6l9.2-33.2h34l9 33.2z" fill="#f7ecd0" />
      {[
        [64, 88],
        [92, 36.6],
        [145, 70],
      ].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 34 - 18})`}>
          <ellipse rx="6.6" ry="4.6" fill="#fffaf0" stroke="#a98c62" strokeWidth=".8" />
          <path d="M-4.4 0h8.8" stroke="#7a5a34" strokeWidth="1.5" strokeDasharray="1 1" />
        </g>
      ))}
    </svg>
  );
}

/** A measuring rod with nine unequal parts, one for each graha. */
export function DasaRod({ parts }: { parts: readonly { years: number; colour: string }[] }) {
  const wide = (years: number) => (years / 120) * 172;
  return (
    <svg viewBox="0 0 200 150" aria-hidden>
      <Shade rx={84} />
      <g transform="rotate(-9 100 90)">
        <rect x="11" y="74" width="178" height="34" rx="6" fill="#4c2a15" />
        <rect x="11" y="70" width="178" height="32" rx="6" fill="#7a4a28" />
        {parts.map((p, i) => (
          <rect
            key={i}
            x={14.8 + parts.slice(0, i).reduce((sum, q) => sum + wide(q.years), 0)}
            y="75"
            width={wide(p.years) - 1.6}
            height="22"
            rx="1.5"
            fill={p.colour}
          />
        ))}
        <path d="M13 73h174" stroke="#fff" strokeWidth="1.5" opacity=".22" />
      </g>
    </svg>
  );
}
