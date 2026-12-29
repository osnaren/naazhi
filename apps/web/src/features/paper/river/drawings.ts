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

/** A stepped, tapering gateway tower with its barrel roof and finials. */
function gopuram(g: G, x: number, base: number, width: number, height: number, tiers: number) {
  const top = width * 0.42;
  const roof = height * 0.13;
  const body = height - roof;
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers;
    const t1 = (i + 1) / tiers;
    const ease = (t: number) => width + (top - width) * Math.pow(t, 0.86);
    const y0 = base - body * t0;
    const y1 = base - body * t1;
    const w0 = ease(t0);
    const w1 = ease(t1);
    g.beginPath();
    g.moveTo(x - w0 / 2, y0);
    g.lineTo(x - w1 / 2 - width * 0.012, y1 + body * 0.018);
    g.lineTo(x - w1 / 2 - width * 0.026, y1);
    g.lineTo(x + w1 / 2 + width * 0.026, y1);
    g.lineTo(x + w1 / 2 + width * 0.012, y1 + body * 0.018);
    g.lineTo(x + w0 / 2, y0);
    g.fill();
  }
  const ry = base - body;
  g.beginPath();
  g.moveTo(x - top / 2 - width * 0.05, ry);
  g.quadraticCurveTo(x - top / 2 - width * 0.03, ry - roof, x - top * 0.3, ry - roof * 0.92);
  g.lineTo(x + top * 0.3, ry - roof * 0.92);
  g.quadraticCurveTo(x + top / 2 + width * 0.03, ry - roof, x + top / 2 + width * 0.05, ry);
  g.fill();
  for (let i = 0; i < 5; i++) {
    const fx = x + (i - 2) * top * 0.14;
    g.beginPath();
    g.ellipse(fx, ry - roof * 1.02, top * 0.026, roof * 0.16, 0, 0, Math.PI * 2);
    g.fill();
    g.fillRect(fx - top * 0.006, ry - roof * 1.32, top * 0.012, roof * 0.3);
  }
}

/**
 * The far bank from the Srirangam steps. Red says how far away a shape is, green marks lit
 * windows, alpha is the shape. The shader colours it for the hour.
 */
export function drawFarBank(): HTMLCanvasElement {
  const W = 2048;
  const H = 820;
  const { canvas, g } = sheet(W, H);
  const r = seeded(20270101);
  const shade = (far: number) => {
    const c = `rgb(${Math.round(far * 255)} 0 0)`;
    g.fillStyle = c;
    g.strokeStyle = c;
  };
  const base = H;

  // Low hills far behind.
  shade(1);
  g.beginPath();
  g.moveTo(0, base);
  for (let x = 0; x <= W; x += 16)
    g.lineTo(x, base - 62 - 26 * Math.sin(x / 290 + 1) - 14 * Math.sin(x / 97) - 5 * r());
  g.lineTo(W, base);
  g.fill();

  // Rockfort: one bare granite hill, right of centre.
  const rx = 1310;
  shade(0.5);
  g.beginPath();
  g.moveTo(rx - 292, base);
  g.bezierCurveTo(rx - 250, base - 110, rx - 236, base - 190, rx - 176, base - 246);
  g.bezierCurveTo(rx - 140, base - 292, rx - 118, base - 372, rx - 58, base - 402);
  g.lineTo(rx - 44, base - 424);
  g.lineTo(rx + 66, base - 428);
  g.bezierCurveTo(rx + 116, base - 400, rx + 122, base - 330, rx + 158, base - 268);
  g.bezierCurveTo(rx + 196, base - 214, rx + 262, base - 150, rx + 316, base);
  g.fill();
  // The mid-hill temple and the steps cut across the face.
  shade(0.36);
  g.fillRect(rx - 196, base - 262, 128, 40);
  g.fillRect(rx - 176, base - 282, 88, 24);
  gopuram(g, rx - 212, base - 222, 40, 84, 4);
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(rx - 74, base - 236);
  g.lineTo(rx + 24, base - 318);
  g.lineTo(rx - 8, base - 372);
  g.lineTo(rx + 10, base - 424);
  g.stroke();
  // Uchi Pillaiyar temple on the summit.
  g.fillRect(rx - 48, base - 458, 112, 34);
  g.fillRect(rx - 56, base - 464, 128, 8);
  g.fillRect(rx - 30, base - 486, 60, 24);
  g.beginPath();
  g.moveTo(rx - 22, base - 486);
  g.quadraticCurveTo(rx - 20, base - 520, rx, base - 528);
  g.quadraticCurveTo(rx + 20, base - 520, rx + 22, base - 486);
  g.fill();
  g.fillRect(rx - 1.5, base - 546, 3, 20);
  g.fillRect(rx + 50, base - 520, 3, 62);
  g.beginPath();
  g.moveTo(rx + 53, base - 520);
  g.lineTo(rx + 76, base - 512);
  g.lineTo(rx + 53, base - 503);
  g.fill();

  shade(0.62);
  gopuram(g, 330, base - 40, 96, 214, 6);
  gopuram(g, 452, base - 40, 56, 118, 4);

  // Trees in two depths.
  for (const [far, count, low, high] of [
    [0.55, 60, 58, 104],
    [0.16, 46, 74, 136],
  ] as const) {
    shade(far);
    g.fillRect(0, base - low * 0.62, W, low);
    for (let i = 0; i < count; i++) {
      const x = ((i + r() * 0.9) / count) * W;
      crown(g, x, base - low * 0.6, 26 + r() * 24, r);
    }
    for (let i = 0; i < count * 0.62; i++) {
      const x = ((i + r()) / (count * 0.62)) * W;
      const tall = low + r() * (high - low) + 22;
      palm(g, x, base - low * 0.35, tall, (r() - 0.5) * 34, r);
    }
  }
  // Bank edge, with a hint of steps.
  shade(0.02);
  g.fillRect(0, base - 12, W, 12);
  for (let i = 0; i < 9; i++) {
    const x = r() * W;
    g.fillRect(x, base - 20 - r() * 12, 40 + r() * 70, 40);
  }

  // Lights: summit, mid-hill, towers and homes along the bank.
  const light = (x: number, y: number, s: number) => {
    const glow = g.createRadialGradient(x, y, 0, x, y, s * 3);
    glow.addColorStop(0, 'rgb(40 255 0 / 1)');
    glow.addColorStop(0.3, 'rgb(40 160 0 / .55)');
    glow.addColorStop(1, 'rgb(40 0 0 / 0)');
    g.fillStyle = glow;
    g.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
  };
  g.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 5; i++) light(rx - 38 + i * 23, base - 444, 4);
  for (let i = 0; i < 6; i++) light(rx - 186 + i * 21, base - 246, 3.6);
  for (let i = 0; i < 9; i++) light(rx - 70 + i * 11, base - 240 - i * 9, 2.2);
  for (let i = 0; i < 6; i++) light(330, base - 70 - i * 27, 3.2);
  for (let i = 0; i < 30; i++) light(r() * W, base - 26 - r() * 26, 2.4 + r() * 2);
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
