import { hashText, makeKolam, seeded, type Kolam, type Point, type Strand } from './kolam';

export const KOLAM_FAMILIES = [
  'ner-pulli-sikku',
  'oodu-pulli-sikku',
  'koor-munai-kambi',
  'padi-kolam',
  'chuzhi-kolam',
  'thamarai-hridaya',
  'thiruvizha-vasal',
  'oram-frieze',
] as const;

export type KolamFamily = (typeof KOLAM_FAMILIES)[number];

export const ORAM_VARIANTS = [
  'wave-braid',
  'drop-loop',
  'sangili',
  'rettai-sangili',
  'padi-border',
  'thoranam',
] as const;

export type OramVariant = (typeof ORAM_VARIANTS)[number];

export interface KolamFamilyMeta {
  readonly id: KolamFamily;
  readonly name: { readonly en: string; readonly ta: string };
  readonly note: { readonly en: string; readonly ta: string };
}

export const KOLAM_FAMILY_INFO: readonly KolamFamilyMeta[] = [
  {
    id: 'ner-pulli-sikku',
    name: { en: 'Ner-Pulli Sikku', ta: 'நேர்ப் புள்ளி சிக்குக் கோலம்' },
    note: {
      en: 'Continuous loops woven round a straight rectangular dot lattice.',
      ta: 'நேர் வரிசைப் புள்ளிகளைச் சுற்றி கை எடுக்காமல் பின்னும் தொடர் கோலம்.',
    },
  },
  {
    id: 'oodu-pulli-sikku',
    name: { en: 'Oodu-Pulli (Idai-Pulli)', ta: 'ஊடு புள்ளி சிக்குக் கோலம்' },
    note: {
      en: 'Staggered triangular dots creating organic six-fold floral loops.',
      ta: 'இடைவெளி மாறிய முக்கோணப் புள்ளிகளில் மலரும் அறுகோண வளையக் கோலம்.',
    },
  },
  {
    id: 'koor-munai-kambi',
    name: { en: 'Koor-Munai Kambi', ta: 'கூறுமுனைக் கம்பிக் கோலம்' },
    note: {
      en: 'Crisp diagonal kambi lines meeting in pointed diamond tips.',
      ta: 'கூர்மையான வைர முனைகளுடன் நேரான கோடுகளால் பின்னும் கம்பிக் கோலம்.',
    },
  },
  {
    id: 'padi-kolam',
    name: { en: 'Padi Kolam', ta: 'படிக் கோலம்' },
    note: {
      en: 'Stepped temple-mandapam squares with cardinal lotus finials and kaavi borders, traditional on Fridays.',
      ta: 'வெள்ளிக்கிழமைகளுக்கும் திருநாட்களுக்கும் உரிய படிக்கட்டு & தாமரை முனைக் கோலம்.',
    },
  },
  {
    id: 'chuzhi-kolam',
    name: { en: 'Chuzhi Swirl', ta: 'சுழிக் கோலம்' },
    note: {
      en: 'Four-fold rotational pinwheel scrolls drawn in one rhythmic turn.',
      ta: 'நான்கு திசையும் சுழலும் நந்தாவர்த்த சுழல் வடிவக் கோலம்.',
    },
  },
  {
    id: 'thamarai-hridaya',
    name: { en: 'Thamarai & Hridayakamalam', ta: 'தாமரை & இதயகமலம்' },
    note: {
      en: 'Sweeping double-embrace lotus arcs and radial star-knot mandalas.',
      ta: 'இதய வடிவத் தாமரை இதழ்களும் ஆருத்ரா நட்சத்திரச் சுழலும் இணைந்த கோலம்.',
    },
  },
  {
    id: 'thiruvizha-vasal',
    name: { en: 'Thiruvizha Vasal', ta: 'திருவிழா வாசல் கோலம்' },
    note: {
      en: 'Framed courtyard border enclosing festive corner knots and marigold accents.',
      ta: 'வாசல் சதுரச் சட்டத்திற்குள் அமைந்த திருவிழா & பொங்கல் கோலம்.',
    },
  },
  {
    id: 'oram-frieze',
    name: { en: 'Oram & Thoranam Border', ta: 'ஓரம் & தோரணக் கோலம்' },
    note: {
      en: 'Running threshold borders and hanging temple festoons with finished ends.',
      ta: 'வாசற்படி மற்றும் சுவர் விளிம்புகளுக்கான முழுமையான ஓரக் கோலம்.',
    },
  },
];

export interface RichKolam extends Kolam {
  readonly family: KolamFamily;
  /** Optional traditional terracotta-red kaavi border lines drawn beside the white flour. */
  readonly kaavi?: readonly Strand[];
  /** Optional marigold / kumkum accent dots inside cardinal petals. */
  readonly accents?: readonly Point[];
  /** Human-readable pulli formula (e.g. "7-5-3-1"). */
  readonly formula: string;
}

export interface OramFrieze {
  readonly variant: OramVariant;
  readonly width: number;
  readonly height: number;
  readonly dots: readonly Point[];
  readonly strands: readonly Strand[];
}

function measureStrand(points: Point[], close = true): Strand {
  const pts = close && points.length > 1 ? [...points, points[0]!] : points;
  let length = 0;
  for (let i = 1; i < pts.length; i++) {
    length += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y);
  }
  return { points: pts, length };
}

function reachOf(strands: readonly Strand[], dots: readonly Point[]): number {
  let max = 0.5;
  for (const s of strands) {
    for (const p of s.points) max = Math.max(max, Math.abs(p.x), Math.abs(p.y));
  }
  for (const d of dots) max = Math.max(max, Math.abs(d.x) + 0.4, Math.abs(d.y) + 0.4);
  return max;
}

function sampleCurve(fn: (t: number) => Point, steps: number, close = true): Strand {
  const pts: Point[] = [];
  for (let i = 0; i < steps; i++) pts.push(fn(i / steps));
  return measureStrand(pts, close);
}

/** Rotate a point around (0, 0) by angle radians. */
const rot = (p: Point, angle: number): Point => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
};

/** 1. Oodu-Pulli / Idai-Pulli: staggered hexagonal triangular lattice with 6-fold floral loops. */
export function makeOoduPulliKolam(seed: number, rings = 2): RichKolam {
  const rand = seeded(seed);
  const r = Math.min(4, Math.max(2, rings));
  const dots: Point[] = [];
  const dy = Math.sqrt(3) / 2;
  for (let row = -r; row <= r; row++) {
    const count = 2 * r + 1 - Math.abs(row);
    const startX = -((count - 1) / 2);
    for (let i = 0; i < count; i++) {
      dots.push({ x: startX + i, y: row * dy });
    }
  }
  const petals = rand() > 0.45 ? 6 : 12;
  const amp = 0.46 + rand() * 0.24;
  const outer = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const rad = r * 0.94 + amp * Math.cos(petals * a) + 0.18 * Math.cos(6 * a);
    return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
  }, 240);
  const weave = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const rad = r * 0.62 + 0.42 * Math.sin(6 * a);
    return { x: rad * Math.cos(a + Math.PI / 6), y: rad * Math.sin(a + Math.PI / 6) };
  }, 180);
  const core = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const rad = 0.52 + 0.16 * Math.cos(6 * a);
    return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
  }, 96);
  const strands = [outer, weave, core];
  const kaavi = [
    sampleCurve((t) => {
      const a = t * Math.PI * 2;
      const rad = r * 0.94 + amp * Math.cos(petals * a) + 0.18 * Math.cos(6 * a) + 0.24;
      return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
    }, 240),
  ];
  const accents: Point[] = [{ x: 0, y: 0 }];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    accents.push({ x: Math.cos(a) * r * 0.78, y: Math.sin(a) * r * 0.78 });
  }
  const formula = `${2 * r + 1}-${2 * r}-${r + 1} ஊடு`;
  return {
    family: 'oodu-pulli-sikku',
    shape: 'flower',
    rings: r,
    seed,
    symmetry: 'mirror8',
    dots,
    strands,
    kaavi,
    accents,
    formula,
    reach: reachOf([...strands, ...kaavi], dots),
    length: strands.reduce((s, x) => s + x.length, 0),
  };
}

/** 2. Koor-Munai Kambi: crisp 45°/90° pointed-tip architectural diamond weaves (zero balloon loops). */
export function makeKoorMunaiKolam(seed: number, rings = 3): RichKolam {
  const rand = seeded(seed);
  const r = Math.min(4, Math.max(2, rings));
  const dots: Point[] = [];
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (Math.abs(x) + Math.abs(y) <= r) dots.push({ x, y });
    }
  }
  // Sharp pointed ogive-tip diamond frames + interlaced cross-squares.
  const strands: Strand[] = [];
  const outerR = r + 0.52;
  const ogive: Point[] = [];
  const notch = 0.22 + rand() * 0.16;
  for (let q = 0; q < 4; q++) {
    const a0 = (q * Math.PI) / 2;
    const a1 = ((q + 1) * Math.PI) / 2;
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const u = i / steps;
      const p0 = { x: Math.cos(a0) * outerR, y: Math.sin(a0) * outerR };
      const p1 = { x: Math.cos(a1) * outerR, y: Math.sin(a1) * outerR };
      // Scalloped pointed steps between cardinal tips
      const wave = Math.sin(u * Math.PI * (r * 2 - 1)) * notch;
      const nx = Math.cos((a0 + a1) / 2);
      const ny = Math.sin((a0 + a1) / 2);
      ogive.push({
        x: p0.x + (p1.x - p0.x) * u + nx * wave,
        y: p0.y + (p1.y - p0.y) * u + ny * wave,
      });
    }
  }
  strands.push(measureStrand(ogive));

  // Inner sharp star-square lattice
  const innerA: Point[] = [];
  const innerB: Point[] = [];
  const mid = r * 0.68;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? mid + 0.45 : mid * 0.58;
    innerA.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad });
    const radB = i % 2 === 0 ? mid * 0.58 : mid + 0.45;
    innerB.push({ x: Math.cos(a) * radB, y: Math.sin(a) * radB });
  }
  strands.push(measureStrand(innerA), measureStrand(innerB));

  const kaavi = [
    measureStrand(
      ogive.map((p) => {
        const len = Math.hypot(p.x, p.y) || 1;
        return { x: p.x + (p.x / len) * 0.22, y: p.y + (p.y / len) * 0.22 };
      }),
    ),
  ];
  const accents: Point[] = [
    { x: 0, y: 0 },
    { x: 0, y: -r + 0.35 },
    { x: r - 0.35, y: 0 },
    { x: 0, y: r - 0.35 },
    { x: -r + 0.35, y: 0 },
  ];
  const formula = `${2 * r + 1}-…-1 கூறுமுனை`;
  return {
    family: 'koor-munai-kambi',
    shape: 'diamond',
    rings: r,
    seed,
    symmetry: 'mirror8',
    dots,
    strands,
    kaavi,
    accents,
    formula,
    reach: reachOf([...strands, ...kaavi], dots),
    length: strands.reduce((s, x) => s + x.length, 0),
  };
}

/** 3. Padi Kolam: stepped temple-threshold architecture + cardinal lotus finials + red kaavi outline. */
export function makePadiKolam(seed: number, rings = 3): RichKolam {
  const rand = seeded(seed);
  const r = Math.min(4, Math.max(2, rings));
  const dots: Point[] = [];
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (Math.max(Math.abs(x), Math.abs(y)) <= r - 1 || Math.abs(x) + Math.abs(y) <= r)
        dots.push({ x, y });
    }
  }
  const s = r - 0.35;
  const step = 0.55;
  // Build one stepped quadrant + cardinal lotus finial, mirror 4-way cleanly
  const buildStepped = (pad: number): Point[] => {
    const base: Point[] = [
      { x: 0, y: -(s + step * 1.65 + pad) },
      { x: 0.42 + pad * 0.4, y: -(s + step * 0.95 + pad) },
      { x: 0.92 + pad * 0.5, y: -(s + step * 0.95 + pad) },
      { x: 0.92 + pad * 0.5, y: -(s + pad) },
      { x: s + pad, y: -(s + pad) },
      { x: s + pad, y: -(0.92 + pad * 0.5) },
      { x: s + step * 0.95 + pad, y: -(0.92 + pad * 0.5) },
      { x: s + step * 0.95 + pad, y: -(0.42 + pad * 0.4) },
    ];
    const pts: Point[] = [];
    for (let q = 0; q < 4; q++) {
      for (const p of base) pts.push(rot(p, (q * Math.PI) / 2));
    }
    return pts;
  };

  const outer = measureStrand(buildStepped(0));
  const inner = measureStrand(buildStepped(-0.34));
  // Central auspicious lotus cross
  const lotus = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const petals = rand() > 0.5 ? 8 : 4;
    const rad = s * 0.42 + 0.32 * Math.abs(Math.cos((petals * a) / 2));
    return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
  }, 144);
  const strands = [outer, inner, lotus];
  const kaavi = [measureStrand(buildStepped(0.24))];
  const accents: Point[] = [
    { x: 0, y: 0 },
    { x: 0, y: -(s + step * 1.15) },
    { x: s + step * 1.15, y: 0 },
    { x: 0, y: s + step * 1.15 },
    { x: -(s + step * 1.15), y: 0 },
  ];
  return {
    family: 'padi-kolam',
    shape: 'square',
    rings: r,
    seed,
    symmetry: 'mirror8',
    dots,
    strands,
    kaavi,
    accents,
    formula: `${2 * r - 1}×${2 * r - 1} படி`,
    reach: reachOf([...strands, ...kaavi], dots),
    length: strands.reduce((sum, x) => sum + x.length, 0),
  };
}

/** 4. Chuzhi Kolam: 4-fold rotational pinwheel scrolls & calligraphic teardrop flourishes. */
export function makeChuzhiKolam(seed: number, rings = 2): RichKolam {
  const rand = seeded(seed);
  const r = Math.min(4, Math.max(2, rings));
  const dots: Point[] = [{ x: 0, y: 0 }];
  for (let q = 0; q < 4; q++) {
    const a = (q * Math.PI) / 2;
    for (let k = 1; k <= r; k++) {
      dots.push(rot({ x: k, y: 0 }, a));
      if (k < r) dots.push(rot({ x: k, y: k * 0.65 }, a));
    }
  }
  const twist = (rand() > 0.5 ? 1 : -1) * (0.45 + rand() * 0.25);
  const scroll = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const lobe = Math.sin(4 * a);
    const rad = r * 0.72 + r * 0.42 * Math.cos(4 * a) + 0.22 * Math.sin(8 * a);
    const swirl = a + twist * lobe;
    return { x: rad * Math.cos(swirl), y: rad * Math.sin(swirl) };
  }, 240);
  const counter = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const rad = r * 0.42 + 0.28 * Math.cos(4 * a + Math.PI / 4);
    const swirl = a - twist * 0.5 * Math.sin(4 * a);
    return { x: rad * Math.cos(swirl), y: rad * Math.sin(swirl) };
  }, 144);
  const strands = [scroll, counter];
  const accents: Point[] = [
    { x: 0, y: 0 },
    ...Array.from({ length: 4 }, (_, q) => rot({ x: r * 0.85, y: 0 }, (q * Math.PI) / 2)),
  ];
  return {
    family: 'chuzhi-kolam',
    shape: 'flower',
    rings: r,
    seed,
    symmetry: 'turn',
    dots,
    strands,
    accents,
    formula: `4-சுழி · ${dots.length} புள்ளி`,
    reach: reachOf(strands, dots),
    length: strands.reduce((sum, x) => sum + x.length, 0),
  };
}

/**
 * 5. Thamarai & Hridayakamalam: sweeping double-embrace heart/lotus arcs + radial star-knot
 * (supports exact symmetry order 1..9 for Name Numerology signatures!).
 */
export function makeThamaraiKolam(seed: number, petals = 8): RichKolam {
  const rand = seeded(seed);
  const n = Math.max(4, Math.min(16, petals));
  const R = 2.95;
  const dots: Point[] = [{ x: 0, y: 0 }];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n;
    dots.push({ x: Math.cos(a) * 1.15, y: Math.sin(a) * 1.15 });
    dots.push({ x: Math.cos(a + Math.PI / n) * 2.15, y: Math.sin(a + Math.PI / n) * 2.15 });
  }
  // Sweeping outer double-line lotus/heart embrace (inspired by Shutterstock #3 top row)
  const outer = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const rad = R * (0.76 + 0.24 * Math.cos(n * a) + 0.08 * Math.cos(2 * n * a));
    return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
  }, 260);
  const embrace = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const rad = R * (0.64 + 0.22 * Math.cos(n * a + Math.PI) + 0.07 * Math.cos(2 * n * a));
    return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
  }, 220);
  // Single-stroke Hridayakamalam modular star-knot inside
  const step = n % 2 === 1 ? Math.floor(n / 2) : n / 2 - 1;
  const starStep = Math.max(2, step % 2 === 0 && n % 2 === 0 ? step + 1 : step);
  const starPts: Point[] = [];
  const starCount = n * 2;
  for (let k = 0; k < starCount; k++) {
    const a = (k * Math.PI * 2 * Math.min(starStep, n - 1)) / starCount;
    const rad = k % 2 === 0 ? 1.48 : 0.62 + rand() * 0.14;
    starPts.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad });
  }
  const core = measureStrand(starPts);
  const strands = [outer, embrace, core];
  const kaavi = [
    sampleCurve((t) => {
      const a = t * Math.PI * 2;
      const rad = R * (0.83 + 0.24 * Math.cos(n * a) + 0.08 * Math.cos(2 * n * a));
      return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
    }, 260),
  ];
  const accents: Point[] = [{ x: 0, y: 0 }];
  for (let i = 0; i < Math.min(n, 8); i++) {
    const a = (i * Math.PI * 2) / Math.min(n, 8);
    accents.push({ x: Math.cos(a) * 2.25, y: Math.sin(a) * 2.25 });
  }
  return {
    family: 'thamarai-hridaya',
    shape: 'flower',
    rings: 3,
    seed,
    symmetry: 'mirror8',
    dots,
    strands,
    kaavi,
    accents,
    formula: `${n}-இதழ் தாமரை`,
    reach: reachOf([...strands, ...kaavi], dots),
    length: strands.reduce((sum, x) => sum + x.length, 0),
  };
}

/** 6. Thiruvizha Vasal: festive square courtyard border with corner knots + inner lotus rosette. */
export function makeThiruvizhaKolam(seed: number): RichKolam {
  const dots: Point[] = [];
  for (let y = -3; y <= 3; y++) {
    for (let x = -3; x <= 3; x++) {
      if (Math.max(Math.abs(x), Math.abs(y)) === 3 || Math.abs(x) + Math.abs(y) <= 2)
        dots.push({ x, y });
    }
  }
  // Scalloped braided square vasal frame
  const framePts: Point[] = [];
  const side = 3.45;
  const perSide = 36;
  for (let edge = 0; edge < 4; edge++) {
    for (let i = 0; i < perSide; i++) {
      const u = i / perSide;
      const along = -side + u * side * 2;
      const scallop = Math.abs(Math.sin(u * Math.PI * 6)) * 0.26;
      const p = { x: along, y: -(side + scallop) };
      framePts.push(rot(p, (edge * Math.PI) / 2));
    }
  }
  const outer = measureStrand(framePts);
  const innerBox = measureStrand([
    { x: -3.08, y: -3.08 },
    { x: 3.08, y: -3.08 },
    { x: 3.08, y: 3.08 },
    { x: -3.08, y: 3.08 },
  ]);
  // Four radial festive rosettes (inspired by Pongal pot symmetry)
  const rosette = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const rad = 1.65 + 0.62 * Math.cos(4 * a) + 0.24 * Math.cos(8 * a);
    return { x: rad * Math.cos(a + Math.PI / 4), y: rad * Math.sin(a + Math.PI / 4) };
  }, 200);
  const center = sampleCurve((t) => {
    const a = t * Math.PI * 2;
    const rad = 0.62 + 0.22 * Math.cos(8 * a);
    return { x: rad * Math.cos(a), y: rad * Math.sin(a) };
  }, 96);
  const strands = [outer, innerBox, rosette, center];
  const kaavi = [
    measureStrand([
      { x: -3.72, y: -3.72 },
      { x: 3.72, y: -3.72 },
      { x: 3.72, y: 3.72 },
      { x: -3.72, y: 3.72 },
    ]),
  ];
  const accents: Point[] = [
    { x: 0, y: 0 },
    { x: -2.1, y: -2.1 },
    { x: 2.1, y: -2.1 },
    { x: 2.1, y: 2.1 },
    { x: -2.1, y: 2.1 },
  ];
  return {
    family: 'thiruvizha-vasal',
    shape: 'square',
    rings: 3,
    seed,
    symmetry: 'mirror8',
    dots,
    strands,
    kaavi,
    accents,
    formula: '7×7 திருவிழா வாசல்',
    reach: reachOf([...strands, ...kaavi], dots),
    length: strands.reduce((sum, x) => sum + x.length, 0),
  };
}

/**
 * 7. Oram & Thoranam Horizontal Threshold Borders:
 * 6 tileable running border kolams with closed left/right finials so no loop is ever clipped.
 */
export function makeOramFrieze(variant: OramVariant, repeats = 10): OramFrieze {
  const count = Math.max(3, Math.min(32, repeats));
  const unit = 2;
  const pad = 1.1;
  const width = count * unit + pad * 2;
  const height = variant === 'thoranam' ? 3.2 : 2.6;
  const cy = height / 2;
  const dots: Point[] = [];
  const strands: Strand[] = [];

  if (variant === 'wave-braid') {
    const top: Point[] = [];
    const bot: Point[] = [];
    const steps = count * 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = pad + u * count * unit;
      const phase = u * count * Math.PI * 2;
      top.push({ x, y: cy - Math.sin(phase) * 0.56 });
      bot.push({ x, y: cy + Math.sin(phase) * 0.56 });
    }
    for (let k = 0; k < count; k++) {
      dots.push({ x: pad + (k + 0.25) * unit, y: cy });
      dots.push({ x: pad + (k + 0.75) * unit, y: cy });
    }
    strands.push(measureStrand([...top, ...bot.reverse()], true));
  } else if (variant === 'drop-loop') {
    const upper: Point[] = [];
    const lower: Point[] = [];
    for (let k = 0; k < count; k++) {
      const cx = pad + (k + 0.5) * unit;
      dots.push({ x: cx, y: cy - 0.48 }, { x: cx, y: cy + 0.48 });
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const r = 0.42;
        upper.push({ x: cx + Math.sin(a) * r, y: cy - 0.48 - Math.cos(a) * r });
        lower.push({ x: cx + Math.sin(a) * r, y: cy + 0.48 + Math.cos(a) * r });
      }
    }
    strands.push(measureStrand(upper, false), measureStrand(lower, false));
    strands.push(
      measureStrand(
        [
          { x: pad * 0.4, y: cy },
          { x: width - pad * 0.4, y: cy },
        ],
        false,
      ),
    );
  } else if (variant === 'sangili' || variant === 'rettai-sangili') {
    const amp = variant === 'rettai-sangili' ? 0.78 : 0.62;
    const ptsA: Point[] = [];
    const ptsB: Point[] = [];
    const steps = count * 20;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = pad + u * count * unit;
      const a = u * count * Math.PI * 2;
      ptsA.push({ x: x + Math.sin(a) * 0.22, y: cy - Math.cos(a) * amp });
      ptsB.push({ x: x - Math.sin(a) * 0.22, y: cy + Math.cos(a) * amp });
    }
    for (let k = 0; k <= count; k++) {
      dots.push({ x: pad + k * unit, y: cy });
    }
    strands.push(measureStrand([...ptsA, ...ptsB.reverse()], true));
    if (variant === 'rettai-sangili') {
      strands.push(
        measureStrand(
          [
            { x: pad * 0.4, y: cy - amp - 0.28 },
            { x: width - pad * 0.4, y: cy - amp - 0.28 },
          ],
          false,
        ),
        measureStrand(
          [
            { x: pad * 0.4, y: cy + amp + 0.28 },
            { x: width - pad * 0.4, y: cy + amp + 0.28 },
          ],
          false,
        ),
      );
    }
  } else if (variant === 'padi-border') {
    const pts: Point[] = [{ x: pad * 0.4, y: cy }];
    for (let k = 0; k < count; k++) {
      const x0 = pad + k * unit;
      const xm = x0 + unit * 0.5;
      const x1 = x0 + unit;
      dots.push({ x: xm, y: cy - 0.42 }, { x: xm, y: cy + 0.42 });
      pts.push(
        { x: x0 + 0.22, y: cy },
        { x: x0 + 0.22, y: cy - 0.72 },
        { x: x1 - 0.22, y: cy - 0.72 },
        { x: x1 - 0.22, y: cy + 0.72 },
        { x: x0 + 0.22, y: cy + 0.72 },
        { x: x0 + 0.22, y: cy },
        { x: x1, y: cy },
      );
    }
    pts.push({ x: width - pad * 0.4, y: cy });
    strands.push(measureStrand(pts, false));
  } else {
    // 'thoranam': hanging triangular temple festoons (inspired by Shutterstock #2 top-right)
    const rail = 0.42;
    strands.push(
      measureStrand(
        [
          { x: pad * 0.3, y: rail },
          { x: width - pad * 0.3, y: rail },
        ],
        false,
      ),
    );
    const festoon: Point[] = [{ x: pad, y: rail }];
    for (let k = 0; k < count; k++) {
      const x0 = pad + k * unit;
      const xm = x0 + unit * 0.5;
      const x1 = x0 + unit;
      dots.push(
        { x: xm, y: rail + 0.52 },
        { x: xm - 0.38, y: rail + 0.96 },
        { x: xm + 0.38, y: rail + 0.96 },
        { x: xm, y: rail + 1.56 },
      );
      festoon.push(
        { x: x0 + 0.24, y: rail + 0.84 },
        { x: xm, y: rail + 2.15 },
        { x: x1 - 0.24, y: rail + 0.84 },
        { x: x1, y: rail },
      );
    }
    strands.push(measureStrand(festoon, false));
  }

  return { variant, width, height, dots, strands };
}

/** Generate any family deterministically from a seed. */
export function makeKolamByFamily(
  family: KolamFamily,
  seed: number,
  options: { rings?: number; petals?: number } = {},
): RichKolam {
  const rings = options.rings ?? 3;
  switch (family) {
    case 'oodu-pulli-sikku':
      return makeOoduPulliKolam(seed, rings);
    case 'koor-munai-kambi':
      return makeKoorMunaiKolam(seed, rings);
    case 'padi-kolam':
      return makePadiKolam(seed, rings);
    case 'chuzhi-kolam':
      return makeChuzhiKolam(seed, Math.min(3, rings));
    case 'thamarai-hridaya':
      return makeThamaraiKolam(seed, options.petals ?? 8);
    case 'thiruvizha-vasal':
      return makeThiruvizhaKolam(seed);
    case 'oram-frieze':
      // Square preview of the stepped border motif when rendered inside a square DateKolam slot
      return makePadiKolam(seed + 17, 2);
    case 'ner-pulli-sikku':
    default: {
      const k = makeKolam({
        shape: seed % 3 === 0 ? 'square' : seed % 3 === 1 ? 'flower' : 'diamond',
        rings: Math.min(3, Math.max(2, rings)),
        seed,
        symmetry: seed % 2 === 0 ? 'mirror8' : 'mirror4',
      });
      return {
        ...k,
        family: 'ner-pulli-sikku',
        formula: `${k.dots.length} நேர்ப் புள்ளி`,
      };
    }
  }
}

export type KolamContext = 'daily' | 'floor-header' | 'numerology' | 'sky';

/**
 * Contextual kolam resolver ensuring zero visual repetition across the site:
 * - `daily`: weekday + festival aware (Fridays → Padi Kolam, Saturdays → Koor-Munai, Sundays → Thamarai, etc.)
 * - `floor-header`: Chuzhi / star geometry distinct from today's daily sheet
 * - `numerology`: Thamarai / Hridayakamalam whose petal symmetry reflects the root number (1–9)
 * - `sky`: Rotational Chuzhi celestial spiral
 */
export function kolamForContext(
  context: KolamContext,
  key: string,
  options: { special?: boolean; rootNumber?: number } = {},
): RichKolam {
  const h = hashText(`${context}:${key}`);
  if (context === 'numerology') {
    const n = options.rootNumber ?? (h % 9) + 1;
    const petals =
      n <= 2
        ? 8
        : n === 3
          ? 6
          : n === 4
            ? 8
            : n === 5
              ? 10
              : n === 6
                ? 12
                : n === 7
                  ? 7
                  : n === 8
                    ? 8
                    : 9;
    return makeThamaraiKolam(h, petals);
  }
  if (context === 'floor-header') {
    return makeChuzhiKolam(h ^ 0x9e3779b9, 3);
  }
  if (context === 'sky') {
    return makeKoorMunaiKolam(h ^ 0x517cc1b7, 3);
  }
  // Daily sheet & river ghat: authentic weekday rhythm + festive motif override
  if (options.special) return makeThiruvizhaKolam(h);
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(key) ? new Date(`${key}T00:00:00Z`).getUTCDay() : h % 7;
  const byWeekday: readonly KolamFamily[] = [
    'thamarai-hridaya', // Sunday (Surya)
    'ner-pulli-sikku', // Monday (Chandra)
    'oodu-pulli-sikku', // Tuesday (Sevvai)
    'chuzhi-kolam', // Wednesday (Budhan)
    'oodu-pulli-sikku', // Thursday (Guru)
    'padi-kolam', // Friday (Sukran — traditional Padi Kolam day!)
    'koor-munai-kambi', // Saturday (Sani — crisp architectural diamond)
  ];
  return makeKolamByFamily(byWeekday[parsed]!, h, { rings: 3 });
}

/** Pick a running Oram border variant for a given month (1..12) so the footer stays fresh year-round. */
export function oramForMonth(month1To12: number): OramVariant {
  return ORAM_VARIANTS[
    (((month1To12 - 1) % ORAM_VARIANTS.length) + ORAM_VARIANTS.length) % ORAM_VARIANTS.length
  ]!;
}
