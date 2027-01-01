import type { ReactNode } from 'react';
import { ASTERISMS } from '../star-figures';
import {
  Block,
  circle,
  Disc,
  hatch,
  House,
  INK,
  InkPlate,
  line,
  on,
  Palm,
  ticks,
  type DiscKind,
} from './kit';

const NINE: readonly DiscKind[] = [
  'suriyan',
  'chandran',
  'sevvai',
  'budhan',
  'guru',
  'sukran',
  'sani',
  'rahu',
  'kethu',
];
/** The same scatter of stars every time. */
const stars = (n: number, height: number, seed = 1) =>
  Array.from({ length: n }, (_, i) => {
    const x = ((i + seed) * 137.5) % 640;
    const y = ((i + seed) * (i + 3) * 17.3) % height;
    const s = 1.6 + ((i * 7) % 4) * 0.9;
    return `M${(x - s).toFixed(1)} ${y.toFixed(1)}h${(s * 2).toFixed(1)}M${x.toFixed(1)} ${(y - s).toFixed(1)}v${(s * 2).toFixed(1)}`;
  }).join('');
const Ground = ({ y = 262 }: { y?: number }) => (
  <>
    <path d={`M14 ${y}Q320 ${y - 7} 626 ${y}`} />
    <path
      className="ink-fine"
      d={Array.from(
        { length: 26 },
        (_, i) => `M${24 + i * 23.4} ${y + 7 + ((i * 5) % 11)}h${8 + ((i * 7) % 15)}`,
      ).join('')}
    />
  </>
);
const Say = ({
  x,
  y,
  size = 22,
  children,
  fill = INK.line,
}: {
  x: number;
  y: number;
  size?: number;
  children: ReactNode;
  fill?: string;
}) => (
  <text x={x} y={y} fontSize={size} textAnchor="middle" stroke="none" fill={fill} fontWeight="700">
    {children}
  </text>
);

/** A home between the Sun and the Moon, and the path the lights keep over its roof. */
const ScienceOfLight = () => (
  <InkPlate height={312}>
    <path d={stars(34, 150, 3)} className="ink-fine" />
    <path d="M70 190C160-32 480-32 570 190" strokeDasharray="2 9" />
    {(['sevvai', 'budhan', 'guru', 'sukran', 'sani'] as const).map((kind, i) => {
      const t = 0.26 + i * 0.12;
      const at = (a: number, b: number, c: number, d: number) =>
        (1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d;
      return (
        <Disc
          key={kind}
          kind={kind}
          x={Math.round(at(70, 160, 480, 570))}
          y={Math.round(at(190, -32, -32, 190))}
          r={13 + (i % 3) * 2.5}
        />
      );
    })}
    <Disc kind="suriyan" x={74} y={180} r={35} />
    <Disc kind="chandran" x={568} y={178} r={36} />
    <Palm x={186} y={272} h={116} lean={-20} />
    <Palm x={472} y={272} h={104} lean={18} />
    <House x={228} y={272} w={196} />
    <Ground y={274} />
  </InkPlate>
);

/** A stick in the sun and its shadow, a palm leaf, a printed almanac and a phone: one count, four ways. */
const ThroughTheAges = () => (
  <InkPlate>
    <Disc kind="suriyan" x={62} y={74} r={27} />
    <path d="M92 90L146 118" strokeDasharray="2 9" />
    <Block d="M112 262v-12h80v12ZM124 250v-12h56v12Z" fill={INK.red} />
    <Block d="M148 238V112l4-8 4 8v126Z" fill={INK.gold} />
    <path d="M192 259l58 1-58-8Z" fill={INK.line} />
    <path d="M112 262h-34M192 262h92" />
    <path
      d={Array.from({ length: 7 }, (_, i) => `M${196 + i * 13} 262v9`).join('')}
      className="ink-fine"
    />
    <g transform="translate(20 4) rotate(-7 300 190)">
      {[0, 1, 2, 3].map((i) => (
        <Block
          key={i}
          d={`M232 ${172 + i * 17}q66-7 136 0v13q-70-6-136 0Z`}
          fill={i % 2 ? INK.pale : INK.gold}
        />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          className="ink-fine"
          d={`M244 ${178 + i * 17}q54-5 112 0`}
          strokeDasharray="9 3 4 3 12 4"
        />
      ))}
      <circle cx="266" cy="205" r="3.4" fill={INK.line} />
      <circle cx="334" cy="205" r="3.4" fill={INK.line} />
      <path d="M266 205c-20 46 30 52 68 0" stroke={INK.red} />
    </g>
    <g transform="translate(6 -8) rotate(4 452 190)">
      <Block d="M404 126h88v126h-88Z" fill={INK.green} />
      <Block d="M412 134h72v110h-72Z" fill={INK.pale} />
      <circle cx="448" cy="160" r="14" fill={INK.gold} />
      <path d={ticks(448, 160, 17, 22, 16)} className="ink-fine" />
      <path d="M422 190h52M422 200h52M422 210h36M422 220h52M422 230h44" className="ink-fine" />
    </g>
    <Block d="M544 130q0-10 10-10h52q10 0 10 10v114q0 10-10 10h-52q-10 0-10-10Z" fill={INK.line} />
    <path d="M552 136h56v100h-56Z" fill={INK.gold} stroke="none" />
    <Say x={580} y={196} size={50}>
      1
    </Say>
    <path d="M558 212h44M558 222h44" className="ink-fine" />
    <Ground />
  </InkPlate>
);

const NineGrahas = () => (
  <InkPlate height={230}>
    <path d={stars(40, 220, 9)} className="ink-fine" />
    <path d="M10 138Q320 62 630 138" className="ink-fine" />
    {NINE.map((kind, i) => {
      const r = [40, 24, 21, 15, 36, 20, 24, 23, 21][i]!;
      const x = [72, 166, 232, 288, 364, 444, 506, 568, 600][i]!;
      const y = [122, 112, 92, 100, 100, 94, 104, 84, 168][i]!;
      return (
        <Disc
          key={kind}
          kind={kind}
          x={kind === 'rahu' ? 580 : kind === 'kethu' ? 560 : x}
          y={y}
          r={r}
        />
      );
    })}
  </InkPlate>
);

/** The Moon's road, parted into twelve by the rasis and into twenty-seven by the stars. */
const TwoBelts = () => {
  const [cx, cy] = [320, 330];
  return (
    <InkPlate>
      <path d={stars(30, 120, 5)} className="ink-fine" />
      <path d={`${circle(cx, cy, 292)}${circle(cx, cy, 250)}${circle(cx, cy, 196)}`} />
      <path d={ticks(cx, cy, 250, 292, 27, 4)} className="ink-fine" />
      <path d={ticks(cx, cy, 196, 250, 12, 15)} />
      {Array.from({ length: 27 }, (_, i) => {
        const [x, y] = on(cx, cy, 271, 4 + (i + 0.5) * (360 / 27));
        return y < 300 ? (
          <path
            key={i}
            d={line(
              [0, 72, 144, 216, 288].flatMap((a) => [on(x, y, 9, a), on(x, y, 3.8, a + 36)]),
              true,
            )}
            fill={i % 2 ? INK.gold : INK.pale}
            className="ink-fine"
          />
        ) : null;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = on(cx, cy, 223, i * 30);
        return y < 300 ? (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="12"
            fill={[INK.red, INK.green, INK.gold, INK.blue][i % 4]}
          />
        ) : null;
      })}
      <path d={`M${cx - 20} 262L${on(cx, cy, 190, -24).join(' ')}`} strokeDasharray="2 9" />
      <Disc kind="chandran" x={on(cx, cy, 166, -24)[0]} y={on(cx, cy, 166, -24)[1]} r={25} />
      <House x={278} y={286} w={92} />
      <Ground y={287} />
    </InkPlate>
  );
};

/** N A A Z H I in Chaldean letters, added down to one number. */
const LettersToNumber = () => {
  const word = [
    ['N', 5],
    ['A', 1],
    ['A', 1],
    ['Z', 7],
    ['H', 5],
    ['I', 1],
  ] as const;
  return (
    <InkPlate height={260}>
      <Block d="M28 66q190-16 380 0v92q-190-12-380 0Z" fill={INK.pale} />
      <circle cx="46" cy="112" r="5" fill={INK.line} />
      {word.map(([letter, value], i) => (
        <g key={i}>
          <Say x={92 + i * 56} y={120} size={54}>
            {letter}
          </Say>
          <Say x={92 + i * 56} y={146} size={22} fill={INK.red}>
            {value}
          </Say>
          <path d={`M${92 + i * 56} 168Q${92 + i * 56} 214 460 ${196 - i}`} className="ink-fine" />
        </g>
      ))}
      <Block d={circle(478, 186, 32)} fill={INK.gold} />
      <Say x={478} y={197} size={32}>
        20
      </Say>
      <path d="M512 172Q534 150 538 132" />
      <Block d={circle(560, 88, 50)} fill={INK.red} />
      <path d={ticks(560, 88, 56, 66, 40)} className="ink-fine" />
      <Say x={560} y={110} size={64} fill={INK.pale}>
        2
      </Say>
    </InkPlate>
  );
};

/** Twelve houses round a person's own horizon, with the one that is rising in the east. */
const TwelveHouses = () => {
  const [cx, cy] = [320, 156];
  return (
    <InkPlate height={312}>
      <path d={`${circle(cx, cy, 142)}${circle(cx, cy, 92)}`} />
      <path
        d={`M${on(cx, cy, 92, 270).join(' ')}L${on(cx, cy, 142, 270).join(' ')}A142 142 0 0 0 ${on(cx, cy, 142, 240).join(' ')}L${on(cx, cy, 92, 240).join(' ')}A92 92 0 0 1 ${on(cx, cy, 92, 270).join(' ')}Z`}
        fill={INK.gold}
      />
      <path d={ticks(cx, cy, 92, 142, 12)} />
      <path d={ticks(cx, cy, 142, 149, 72)} className="ink-fine" />
      {Array.from({ length: 12 }, (_, i) => {
        const [x, y] = on(cx, cy, 117, 255 - i * 30);
        return (
          <Say key={i} x={x} y={y + 8} size={24}>
            {i + 1}
          </Say>
        );
      })}
      <path d="M24 158H616" />
      <path
        className="ink-fine"
        d={Array.from(
          { length: 12 },
          (_, i) =>
            `M${30 + i * 12} ${166 + ((i * 5) % 9)}h9M${478 + i * 12} ${166 + ((i * 5) % 9)}h9`,
        ).join('')}
      />
      <Disc kind="suriyan" x={88} y={138} r={25} />
      <House x={276} y={174} w={88} />
      <Palm x={556} y={158} h={104} lean={-14} />
    </InkPlate>
  );
};

/** The five limbs of a day, told off on the fingers the way elders do. */
const FiveFingers = () => (
  <InkPlate height={320}>
    <Block
      d="M262 306C256 262 232 236 214 206C202 186 176 172 184 156C194 140 222 158 240 176C250 186 254 186 252 168L240 78C238 58 262 54 267 74L283 150C286 158 292 156 291 148L290 52C290 32 316 32 317 52L322 148C322 156 329 156 330 148L343 66C347 46 371 50 369 70L362 158C361 166 368 168 371 160L392 104C400 86 422 94 417 112C408 148 402 176 396 210C390 244 382 268 382 306Z"
      fill={INK.gold}
    />
    <path
      className="ink-fine"
      d="M252 196C284 214 330 206 352 178M240 222C280 244 330 234 388 196M268 240C284 262 288 284 286 304M246 104l20-4M252 132l20-4M290 84h27M291 114h27M340 90l27 4M336 118l28 3M392 122l20 6M384 146l21 6M206 168l-10 14M224 184l-12 16"
    />
    <Disc kind="suriyan" x={128} y={126} r={23} />
    <path d="M152 138l24 10" strokeDasharray="2 7" />
    <Disc kind="chandran" x={216} y={40} r={23} />
    <path d="M238 50l8 6" strokeDasharray="2 7" />
    <g fill={INK.pale}>
      <polyline points="276,-6 298,10 322,0 340,14" transform="translate(-4 14)" fill="none" />
      {[
        [272, 8],
        [294, 24],
        [318, 14],
        [336, 28],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="5" fill={INK.red} />
      ))}
    </g>
    <circle cx="402" cy="42" r="18" fill={INK.gold} />
    <circle cx="424" cy="42" r="18" fill="none" />
    <path d={hatch(424, 42, 18, 0, 3.4, 0.2)} className="ink-fine" />
    <path d={`${circle(474, 104, 21)}M474 83v42`} />
    <path d="M474 83a21 21 0 0 1 0 42Z" fill={INK.blue} />
    <path d="M428 104h16" strokeDasharray="2 7" />
  </InkPlate>
);

/** A life of 120 years walked past its nine rulers, each stone as large as its years. */
const LongRoad = () => {
  const years = [7, 20, 6, 10, 7, 18, 16, 19, 17];
  const order: readonly DiscKind[] = [
    'kethu',
    'sukran',
    'suriyan',
    'chandran',
    'sevvai',
    'rahu',
    'guru',
    'sani',
    'budhan',
  ];
  let x = 34;
  return (
    <InkPlate height={250}>
      <path
        d="M0 176C90 60 170 216 262 150S430 60 486 140 600 170 640 84"
        strokeWidth="20"
        stroke={INK.red}
        opacity="0.34"
      />
      <path d="M0 176C90 60 170 216 262 150S430 60 486 140 600 170 640 84" strokeDasharray="10 9" />
      {order.map((kind, i) => {
        const r = 9 + years[i]! * 1.06;
        x += r + 5;
        const at = x;
        x += r + (kind === 'sani' ? 20 : 5);
        const y = [128, 124, 150, 150, 160, 122, 100, 124, 140][i]!;
        return (
          <g key={kind}>
            <Disc kind={kind} x={at} y={y} r={r * 0.82} />
            <Say x={at} y={y + r + 27} size={19}>
              {years[i]}
            </Say>
          </g>
        );
      })}
    </InkPlate>
  );
};

/** Seven neighbours and who visits whom. */
const Neighbours = () => {
  const [cx, cy, r] = [320, 156, 116];
  const seven = NINE.slice(0, 7);
  const friends = [
    [0, 1],
    [0, 2],
    [0, 4],
    [0, 3],
    [1, 3],
    [1, 4],
    [2, 4],
    [2, 1],
    [3, 5],
    [5, 6],
    [3, 6],
  ] as const;
  const place = (i: number) => {
    const deg = (i * 360) / 7;
    const [x, y] = on(cx, cy, r, deg);
    return [cx + (x - cx) * 1.9, y] as const;
  };
  return (
    <InkPlate height={320}>
      {friends.map(([a, b]) => {
        const [x1, y1] = place(a);
        const [x2, y2] = place(b);
        return (
          <path
            key={`${a}${b}`}
            d={`M${x1} ${y1}Q${(x1 + x2) / 2 + (cx - (x1 + x2) / 2) * 0.35} ${(y1 + y2) / 2 + (cy - (y1 + y2) / 2) * 0.35} ${x2} ${y2}`}
            stroke={INK.red}
            strokeWidth="3"
          />
        );
      })}
      {seven.map((kind, i) => {
        const [x, y] = place(i);
        return (
          <g key={kind}>
            <circle cx={x} cy={y} r="40" fill="#ecd9a8" stroke="none" />
            <Disc kind={kind} x={x} y={y} r={kind === 'suriyan' ? 21 : kind === 'sani' ? 19 : 25} />
          </g>
        );
      })}
    </InkPlate>
  );
};

/** One rasi opened like a palm-leaf fan into its nine navamsams. */
const LeafFan = () => {
  const [cx, cy] = [410, 300];
  return (
    <InkPlate height={320}>
      <path d={`${circle(112, 150, 88)}${circle(112, 150, 50)}`} />
      <path d={ticks(112, 150, 50, 88, 12)} />
      <path
        d={`M112 150L${on(112, 150, 88, 60).join(' ')}A88 88 0 0 1 ${on(112, 150, 88, 90).join(' ')}Z`}
        fill={INK.gold}
      />
      <path
        d={`M${on(112, 150, 92, 60).join(' ')}L${on(cx, cy, 276, -52).join(' ')}M${on(112, 150, 92, 90).join(' ')}L${cx - 34} ${cy - 18}`}
        strokeDasharray="3 8"
      />
      {Array.from({ length: 9 }, (_, i) => {
        const from = -50 + i * 11.2;
        const d = line(
          [
            on(cx, cy, 44, from),
            on(cx, cy, 262, from),
            on(cx, cy, 274, from + 5.6),
            on(cx, cy, 262, from + 11.2),
            on(cx, cy, 44, from + 11.2),
          ],
          true,
        );
        const [x, y] = on(cx, cy, 226, from + 5.6);
        return (
          <g key={i}>
            <Block d={d} fill={[INK.gold, INK.pale, INK.red][i % 3]!} />
            <path
              d={line([on(cx, cy, 52, from + 5.6), on(cx, cy, 196, from + 5.6)])}
              className="ink-fine"
            />
            <Say x={x} y={y + 9} size={25} fill={i % 3 === 2 ? INK.pale : INK.line}>
              {i + 1}
            </Say>
          </g>
        );
      })}
      <Block d={`M${cx - 9} ${cy - 42}h18l4 60h-26Z`} fill={INK.green} />
    </InkPlate>
  );
};

/** Six Tamil seasons in one wheel, inside the sixty years that go round it. */
const SixSeasons = () => {
  const [cx, cy] = [320, 166];
  const paint = [INK.green, INK.gold, INK.blue, '#8a6a8f', INK.pale, INK.red];
  return (
    <InkPlate height={332}>
      <path d={circle(cx, cy, 152)} />
      <path d={ticks(cx, cy, 140, 152, 60)} className="ink-fine" />
      {paint.map((fill, i) => (
        <Block
          key={i}
          fill={fill}
          d={`M${cx} ${cy}L${on(cx, cy, 134, i * 60).join(' ')}A134 134 0 0 1 ${on(cx, cy, 134, i * 60 + 60).join(' ')}Z`}
        />
      ))}
      <path d={circle(cx, cy, 30)} fill="#ecd9a8" />
      {/* Young leaves, the high sun, rain, the cold wind, dew and the ripe grain. */}
      <g transform={`translate(${on(cx, cy, 86, 30).join(' ')})`}>
        <path
          d="M-24 22Q2 8 20-24M-10 12q-22-4-24-22 20 2 24 22M6-4q-20-10-16-28 16 8 16 28M8 2q20 2 28-12-20-6-28 12"
          fill={INK.pale}
        />
      </g>
      <Disc kind="suriyan" x={on(cx, cy, 86, 90)[0]} y={on(cx, cy, 86, 90)[1]} r={17} />
      <g transform={`translate(${on(cx, cy, 86, 150).join(' ')})`}>
        <path d="M-30-8a13 13 0 0 1 12-16 17 17 0 0 1 32 0 13 13 0 0 1 12 16Z" fill={INK.pale} />
        <path d="M-20 0l-5 13M-6 0l-5 16M8 0L3 13M20 0l-5 16" stroke={INK.pale} strokeWidth="3" />
      </g>
      <g
        transform={`translate(${on(cx, cy, 86, 210).join(' ')})`}
        stroke={INK.pale}
        strokeWidth="3.4"
      >
        <path d="M-30-12h38c16 0 16-20 2-20M-34 2h62c16 0 16 20 1 20M-26 14h30" />
      </g>
      <g transform={`translate(${on(cx, cy, 86, 270).join(' ')})`} fill={INK.blue}>
        <path d="M-16-10q9 13 0 18-9-5 0-18ZM8-24q9 13 0 18-9-5 0-18ZM14 6q9 13 0 18-9-5 0-18Z" />
      </g>
      <g transform={`translate(${on(cx, cy, 86, 330).join(' ')})`}>
        <path d="M-12 30Q-10-6 14-28M-4 30Q4 2 26-10" stroke={INK.pale} strokeWidth="3" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M${-8 + i * 5} ${4 - i * 8}q-12-2-13-12 12 0 13 12ZM${2 + i * 5} ${8 - i * 5}q12 0 14-10-12-1-14 10Z`}
            fill={INK.gold}
            className="ink-fine"
          />
        ))}
      </g>
      <Disc kind="guru" x={320} y={166} r={17} />
      <Palm x={76} y={300} h={176} lean={20} />
      <Palm x={574} y={300} h={148} lean={-22} />
    </InkPlate>
  );
};

/** Two star groups and the twenty-seven between which an elder counts. */
const TwoStars = () => (
  <InkPlate height={270}>
    <path d={stars(44, 190, 12)} className="ink-fine" />
    {[
      [3, 24],
      [12, 436],
    ].map(([index, x]) => (
      <g key={index} transform={`translate(${x} 24) scale(1.5)`}>
        <polyline
          points={ASTERISMS[index!]!.map((s) => `${s[0]},${s[1]}`).join(' ')}
          strokeWidth="1.2"
        />
        {ASTERISMS[index!]!.map(([sx, sy, r], i) => (
          <path
            key={i}
            className="ink-fine"
            fill={i % 2 ? INK.pale : INK.gold}
            d={line(
              [0, 72, 144, 216, 288].flatMap((a) => [
                on(sx, sy, r * 3.2, a),
                on(sx, sy, r * 1.35, a + 36),
              ]),
              true,
            )}
          />
        ))}
      </g>
    ))}
    {Array.from({ length: 10 }, (_, i) => {
      const t = i / 9;
      const x = 114 + 412 * t;
      const y = 170 + Math.sin(t * Math.PI) * 62;
      return (
        <circle
          key={i}
          cx={x.toFixed(1)}
          cy={y.toFixed(1)}
          r={i === 0 || i === 9 ? 11 : 6.5}
          fill={i === 0 ? INK.red : i === 9 ? INK.blue : INK.gold}
        />
      );
    })}
  </InkPlate>
);

const PLATES: Readonly<Record<string, () => ReactNode>> = {
  'what-is-josiyam': ScienceOfLight,
  'history-of-tamil-astrology': ThroughTheAges,
  'nine-grahas': NineGrahas,
  'rasi-and-nakshatra': TwoBelts,
  'how-name-numerology-works': LettersToNumber,
  'the-twelve-bhavas': TwelveHouses,
  'five-limbs-of-panchangam': FiveFingers,
  'dasa-and-peyarchi': LongRoad,
  'graha-friendships': Neighbours,
  'varga-divisional-charts': LeafFan,
  'sixty-tamil-years-and-seasons': SixSeasons,
  'thirumana-porutham': TwoStars,
};

/** The drawing that opens a lesson. */
export function LessonPlate({ slug }: { slug: string }) {
  const Plate = PLATES[slug];
  return Plate ? <Plate /> : null;
}
