/** Small drawings the river needs until painted ones arrive. Drawn once into canvases. */
function sheet(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, g: canvas.getContext('2d')! };
}

/** Deterministic, so the far bank is the same place every day. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type G = CanvasRenderingContext2D;

function palm(g: G, x: number, base: number, height: number, lean: number, r: () => number) {
  const topX = x + lean;
  const topY = base - height;
  g.lineWidth = Math.max(1.4, height * 0.028);
  g.beginPath();
  g.moveTo(x, base);
  g.quadraticCurveTo(x + lean * 0.2, base - height * 0.6, topX, topY);
  g.stroke();
  const fronds = 10;
  for (let i = 0; i < fronds; i++) {
    const a = Math.PI * (-0.12 + (1.24 * i) / (fronds - 1)) + (r() - 0.5) * 0.24;
    const len = height * (0.26 + r() * 0.12);
    const ex = topX + Math.cos(a) * len;
    const ey = topY - Math.sin(a) * len * 0.62 + len * 0.34;
    const mx = topX + Math.cos(a) * len * 0.56;
    const my = topY - Math.sin(a) * len * 0.72 - len * 0.05;
    g.beginPath();
    g.moveTo(topX, topY);
    g.quadraticCurveTo(mx, my - height * 0.012, ex, ey);
    g.quadraticCurveTo(mx, my + height * 0.05, topX, topY + 1);
    g.fill();
    // Hanging leaflets give the frond its comb.
    g.lineWidth = Math.max(0.7, height * 0.007);
    for (let k = 3; k < 10; k++) {
      const t = k / 10;
      const px = (1 - t) ** 2 * topX + 2 * (1 - t) * t * mx + t * t * ex;
      const py = (1 - t) ** 2 * topY + 2 * (1 - t) * t * my + t * t * ey;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + Math.cos(a) * height * 0.018, py + height * 0.075 * (1 - t * 0.5));
      g.stroke();
    }
  }
}

function crown(g: G, x: number, y: number, size: number, r: () => number) {
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.arc(
      x + (r() - 0.5) * size * 1.5,
      y - r() * size * 0.7,
      size * (0.24 + r() * 0.3),
      0,
      Math.PI * 2,
    );
    g.fill();
  }
}

type Shade = (carving: number) => void;

/**
 * A Dravidian gateway tower: a plain granite base with its door, tapering storeys crowded with
 * figures, a barrel roof with a row of finials. Drawn storey by storey, so it holds up when large.
 */
function gopuram(
  g: G,
  x: number,
  base: number,
  width: number,
  height: number,
  tiers: number,
  shade: Shade,
  r: () => number,
) {
  const stone = height * 0.17;
  const roof = height * 0.1;
  const body = height - stone - roof;
  const top = width * 0.4;
  const half = (t: number) => (width * 0.94 + (top - width * 0.94) * Math.pow(t, 0.9)) / 2;
  const box = (cx: number, y: number, w: number, h: number) => g.fillRect(cx - w / 2, y - h, w, h);
  const fine = width > 90;

  // Granite storeys, then the deep door.
  shade(0.34);
  box(x, base, width * 1.04, stone * 0.5);
  shade(0.46);
  box(x, base - stone * 0.5, width, stone * 0.5);
  shade(0.72);
  box(x, base - stone * 0.47, width * 1.08, stone * 0.05);
  box(x, base - stone * 0.96, width * 1.05, stone * 0.06);
  if (fine) {
    for (let i = -6; i <= 6; i++) {
      if (Math.abs(i) < 2) continue;
      shade(0.62);
      box(x + (i / 6) * width * 0.47, base - 2, width * 0.018, stone * 0.94);
    }
  }
  shade(0.05);
  box(x, base, width * 0.17, stone * 0.9);

  let y = base - stone;
  for (let i = 0; i < tiers; i++) {
    // Storeys grow shorter as they climb, which is what makes the tower look so tall.
    const share = (1.36 - (0.72 * i) / tiers) / tiers;
    const h = body * share;
    const t0 = (base - stone - y) / body;
    const w = half(t0) * 2;
    const next = half(Math.min(1, t0 + share)) * 2;
    shade(0.4);
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.lineTo(x - next / 2, y - h);
    g.lineTo(x + next / 2, y - h);
    g.lineTo(x + w / 2, y);
    g.fill();
    // Cornice, pale on its upper edge, with a shadow under it.
    shade(0.12);
    box(x, y - h * 0.62, w * 0.985, h * 0.07);
    shade(0.86);
    box(x, y - h * 0.7, (w + next) / 2 + width * 0.03, h * 0.09);
    // The row of figures and small shrines.
    const count = Math.max(4, Math.round(w / (fine ? 9 : 7)));
    for (let k = 0; k <= count; k++) {
      const fx = x - w / 2 + (k / count) * w;
      const tall = h * (0.42 + r() * 0.2) * (k % 4 === 0 ? 1.28 : 1);
      shade(0.5 + r() * 0.48);
      g.beginPath();
      g.ellipse(fx, y - tall * 0.42, w * 0.011 + 1.1, tall * 0.44, 0, 0, Math.PI * 2);
      g.fill();
      if (fine) {
        g.beginPath();
        g.arc(fx, y - tall * 0.9, w * 0.008 + 0.8, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Roof edge of the storey: rounded kudu arches that break the outline.
    const kudus = Math.max(3, Math.round(next / (fine ? 17 : 11)));
    for (let k = 0; k <= kudus; k++) {
      const kx = x - next / 2 + (k / kudus) * next;
      shade(0.66 + r() * 0.26);
      g.beginPath();
      g.arc(kx, y - h * 0.84, h * 0.17, Math.PI, 0);
      g.fill();
    }
    shade(0.06);
    box(x, y - h * 0.08, w * 0.1, h * 0.56);
    y -= h;
  }

  // Barrel roof, horned at both ends, with its line of brass finials.
  const ry = base - stone - body;
  shade(0.6);
  g.beginPath();
  g.moveTo(x - top * 0.52, ry);
  g.bezierCurveTo(
    x - top * 0.6,
    ry - roof * 0.7,
    x - top * 0.46,
    ry - roof * 1.02,
    x - top * 0.3,
    ry - roof * 0.92,
  );
  g.lineTo(x + top * 0.3, ry - roof * 0.92);
  g.bezierCurveTo(
    x + top * 0.46,
    ry - roof * 1.02,
    x + top * 0.6,
    ry - roof * 0.7,
    x + top * 0.52,
    ry,
  );
  g.fill();
  shade(0.9);
  for (const side of [-1, 1]) {
    g.beginPath();
    g.arc(x + side * top * 0.46, ry - roof * 0.42, roof * 0.36, 0, Math.PI * 2);
    g.fill();
  }
  shade(0.3);
  box(x, ry - roof * 0.3, top * 0.7, roof * 0.08);
  const finials = tiers > 8 ? 13 : 5;
  shade(1);
  for (let i = 0; i < finials; i++) {
    const fx = x + (i / (finials - 1) - 0.5) * top * 0.66;
    g.beginPath();
    g.ellipse(fx, ry - roof * 1.02, Math.max(1, top * 0.017), roof * 0.14, 0, 0, Math.PI * 2);
    g.fill();
    g.fillRect(fx - 0.7, ry - roof * 1.3, 1.4, roof * 0.24);
  }
}

/**
 * The far bank at Srirangam, looking north. Red says how far away a shape is, blue its carving,
 * green its lit openings, alpha the shape. The shader gives it the colour of the hour.
 */
export function drawFarBank(kind: 'tall' | 'wide'): HTMLCanvasElement {
  const W = 2048;
  const H = Math.round(W * 0.48);
  const { canvas, g } = sheet(W, H);
  const r = seeded(20270103);
  const shader =
    (far: number): Shade =>
    (carving) => {
      const c = `rgb(${Math.round(far * 255)} 0 ${Math.round(carving * 255)})`;
      g.fillStyle = c;
      g.strokeStyle = c;
    };
  const base = H;
  const tall = kind === 'tall';
  const place = tall
    ? { x: 0.56, h: 0.42, w: 0.2, trees: 1.18 }
    : { x: 0.665, h: 0.233, w: 0.112, trees: 0.72 };
  const tx = place.x * W;
  const th = place.h * W;
  const tw = place.w * W;
  const bank = 40 * place.trees;

  // Two inner towers, paler, behind and to the right.
  gopuram(g, tx + tw * 1.02, base - bank, tw * 0.42, th * 0.5, 7, shader(0.82), r);
  gopuram(g, tx + tw * 1.5, base - bank, tw * 0.34, th * 0.38, 6, shader(0.95), r);
  gopuram(g, tx - tw * 1.5, base - bank, tw * 0.3, th * 0.3, 5, shader(0.95), r);

  const grove = (far: number, count: number, low: number, high: number, foot: number) => {
    const shade = shader(far);
    shade(0.34);
    g.fillRect(0, base - foot, W, foot);
    for (let i = 0; i < count; i++) {
      shade(0.24 + r() * 0.24);
      crown(g, ((i + r()) / count) * W, base - foot, (22 + r() * 26) * place.trees, r);
    }
    // Palms stand in uneven clusters, never in a row.
    let x = r() * 40;
    while (x < W) {
      const cluster = 1 + Math.floor(r() * 4);
      for (let k = 0; k < cluster; k++) {
        shade(0.28 + r() * 0.4);
        const height = (low + r() * (high - low)) * place.trees;
        palm(g, x + (r() - 0.5) * 66, base - foot * 0.5, height, (r() - 0.5) * height * 0.44, r);
      }
      x += (60 + r() * 210) * (0.6 + place.trees * 0.5);
    }
  };
  grove(0.72, 40, 70, 128, 46 * place.trees);
  gopuram(g, tx, base - bank * 0.55, tw, th - bank * 0.55, 13, shader(0.4), r);
  // Tiled roofs along the bank.
  const roofs = shader(0.36);
  for (let i = 0; i < 17; i++) {
    const x = r() * W;
    const w = (50 + r() * 90) * place.trees;
    const h = (16 + r() * 12) * place.trees;
    const foot = base - 14;
    roofs(0.62 + r() * 0.2);
    g.fillRect(x, foot - h, w, h);
    roofs(0.3 + r() * 0.2);
    g.beginPath();
    g.moveTo(x - 9, foot - h);
    g.lineTo(x + w * 0.16, foot - h * 2);
    g.lineTo(x + w * 0.84, foot - h * 2);
    g.lineTo(x + w + 9, foot - h);
    g.fill();
  }
  grove(0.2, 30, 84, 158, 26 * place.trees);
  shader(0.12)(0.2);
  g.fillRect(0, base - 9, W, 9);

  // Lamps in the tower's openings and in the homes along the water.
  const light = (x: number, y: number, s: number) => {
    const glow = g.createRadialGradient(x, y, 0, x, y, s * 3);
    glow.addColorStop(0, 'rgb(60 255 120 / 1)');
    glow.addColorStop(0.3, 'rgb(60 170 90 / .55)');
    glow.addColorStop(1, 'rgb(60 0 40 / 0)');
    g.fillStyle = glow;
    g.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
  };
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 12; i++) light(tx, base - th * (0.13 + i * 0.066), 2.4 + tw * 0.008);
  for (let i = 0; i < 30; i++) light(r() * W, base - 16 - r() * 30, 2.2 + r() * 2.2);
  return canvas;
}

/** A carved granite pillar in deep shade that frames the view from the left. */
export function drawPillar(): HTMLCanvasElement {
  const { canvas, g } = sheet(220, 1200);
  const band = (y: number, h: number, half: number, light: number) => {
    const fill = g.createLinearGradient(110 - half, 0, 110 + half, 0);
    fill.addColorStop(0, `rgb(${38 * light} ${36 * light} ${46 * light})`);
    fill.addColorStop(0.62, `rgb(${70 * light} ${64 * light} ${70 * light})`);
    fill.addColorStop(0.9, `rgb(${150 * light} ${126 * light} ${112 * light})`);
    fill.addColorStop(1, `rgb(${84 * light} ${74 * light} ${78 * light})`);
    g.fillStyle = fill;
    g.fillRect(110 - half, y, half * 2, h);
  };
  band(0, 1200, 58, 1);
  // Bracket and capital.
  band(0, 60, 110, 0.9);
  band(60, 26, 92, 1.1);
  band(86, 40, 76, 0.8);
  // Square blocks joined by sixteen-sided shafts, as in the halls at Srirangam.
  for (const y of [190, 560, 930]) {
    band(y, 170, 76, 0.94);
    band(y - 12, 12, 82, 1.2);
    band(y + 170, 12, 82, 0.66);
    g.strokeStyle = 'rgb(190 160 140 / .35)';
    g.lineWidth = 3;
    g.strokeRect(52, y + 22, 116, 126);
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.moveTo(110, y + 85);
      g.quadraticCurveTo(
        110 + Math.cos(a - 0.4) * 34,
        y + 85 + Math.sin(a - 0.4) * 34,
        110 + Math.cos(a) * 48,
        y + 85 + Math.sin(a) * 48,
      );
      g.quadraticCurveTo(
        110 + Math.cos(a + 0.4) * 34,
        y + 85 + Math.sin(a + 0.4) * 34,
        110,
        y + 85,
      );
    }
    g.stroke();
  }
  g.fillStyle = 'rgb(20 18 28 / .3)';
  for (const x of [76, 98, 122, 146]) g.fillRect(x, 126, 4, 1074);
  return canvas;
}

/** A cup of dried leaf with a clay lamp in it, unlit. */
export function drawLamp(): HTMLCanvasElement {
  const { canvas, g } = sheet(320, 150);
  const cup = g.createLinearGradient(0, 40, 0, 145);
  cup.addColorStop(0, '#9c7a43');
  cup.addColorStop(0.5, '#6f5429');
  cup.addColorStop(1, '#3a2a14');
  g.fillStyle = cup;
  g.beginPath();
  g.moveTo(8, 58);
  g.quadraticCurveTo(40, 138, 160, 143);
  g.quadraticCurveTo(280, 138, 312, 58);
  g.quadraticCurveTo(160, 92, 8, 58);
  g.fill();
  g.strokeStyle = 'rgb(40 26 10 / .5)';
  g.lineWidth = 2;
  for (let i = -5; i <= 5; i++) {
    g.beginPath();
    g.moveTo(160 + i * 27, 78 - Math.abs(i) * 2.6);
    g.quadraticCurveTo(160 + i * 21, 118, 160 + i * 8, 141);
    g.stroke();
  }
  const inside = g.createLinearGradient(0, 24, 0, 88);
  inside.addColorStop(0, '#4c3818');
  inside.addColorStop(1, '#a48450');
  g.fillStyle = inside;
  g.beginPath();
  g.ellipse(160, 58, 152, 30, 0, 0, Math.PI * 2);
  g.fill();
  const clay = g.createLinearGradient(0, 28, 0, 80);
  clay.addColorStop(0, '#c0693d');
  clay.addColorStop(1, '#7a3516');
  g.fillStyle = clay;
  g.beginPath();
  g.ellipse(160, 56, 62, 20, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#4a2410';
  g.beginPath();
  g.ellipse(160, 51, 50, 12, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#f1e6d2';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(160, 54);
  g.lineTo(166, 40);
  g.stroke();
  return canvas;
}

/** A lotus seen from just above the water. */
export function drawLotus(): HTMLCanvasElement {
  const { canvas, g } = sheet(256, 170);
  g.fillStyle = '#2f5e47';
  g.beginPath();
  g.ellipse(128, 138, 122, 26, 0, 0, Math.PI * 2);
  g.fill();
  const petal = (angle: number, length: number, width: number, top: string, foot: string) => {
    g.save();
    g.translate(128, 134);
    g.rotate(angle);
    const fill = g.createLinearGradient(0, -length, 0, 0);
    fill.addColorStop(0, top);
    fill.addColorStop(1, foot);
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-width, -length * 0.35, -width * 0.6, -length * 0.8, 0, -length);
    g.bezierCurveTo(width * 0.6, -length * 0.8, width, -length * 0.35, 0, 0);
    g.fill();
    g.restore();
  };
  for (const a of [-1.25, -0.85, -0.45, 0, 0.45, 0.85, 1.25])
    petal(a, 104, 30, '#e58aa6', '#f9dfe2');
  for (const a of [-1.05, -0.62, -0.2, 0.2, 0.62, 1.05]) petal(a, 88, 27, '#ee9fb6', '#fdf0ea');
  for (const a of [-0.4, 0, 0.4]) petal(a, 66, 22, '#f6bccb', '#fff6ee');
  return canvas;
}

/** Three loose marigold and jasmine petals. */
export function drawPetals(): HTMLCanvasElement {
  const { canvas, g } = sheet(128, 64);
  for (const [x, y, a, c] of [
    [34, 38, 0.3, '#f0931f'],
    [70, 26, -0.5, '#ffd98a'],
    [94, 42, 0.9, '#d9502a'],
  ] as const) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  return canvas;
}
