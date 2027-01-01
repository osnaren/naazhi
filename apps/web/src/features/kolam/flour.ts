import { seeded, type Point, type RichKolam } from '@naazhi/kolam';

/** One pinch of flour: which line it belongs to, and where it falls. */
interface Grain extends Point {
  readonly strand: number;
}

/** Points every so often along every line, close enough together to read as one pour of flour. */
export function pourOf(kolam: RichKolam, step = 0.035): readonly Grain[] {
  return kolam.strands.flatMap((s, strand) => {
    const grains: Grain[] = [];
    let walked = 0;
    let next = 0;
    for (let i = 1; i < s.points.length; i++) {
      const a = s.points[i - 1]!;
      const b = s.points[i]!;
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      while (next <= walked + d) {
        const k = d ? (next - walked) / d : 0;
        grains.push({
          strand,
          x: a.x + (b.x - a.x) * k,
          y: a.y + (b.y - a.y) * k,
        });
        next += step;
      }
      walked += d;
    }
    const last = s.points.at(-1)!;
    grains.push({ strand, x: last.x, y: last.y });
    return grains;
  });
}

/**
 * Rice flour on a red floor. Lines are poured grain by grain on a canvas, so they have the soft,
 * uneven edge a hand leaves, and only the new part is drawn each time.
 */
export class FlourFloor {
  private dots = 0;
  private grains = 0;
  private finished = false;

  constructor(
    private readonly g: CanvasRenderingContext2D,
    private readonly size: number,
    private readonly kolam: RichKolam,
    readonly pour: readonly Grain[],
    private readonly red: boolean,
  ) {
    this.clear();
  }

  /** Pixels in one step between dots. */
  get unit() {
    return this.size / 2 / (this.kolam.reach + 0.45);
  }

  private clear() {
    this.g.setTransform(1, 0, 0, 1, 0, 0);
    this.g.globalCompositeOperation = 'source-over';
    this.g.clearRect(0, 0, this.size, this.size);
    this.g.setTransform(1, 0, 0, 1, this.size / 2, this.size / 2);
    this.dots = this.grains = 0;
    this.finished = false;
  }

  draw(dots: number, grains: number, done: boolean) {
    if (dots < this.dots || grains < this.grains || (this.finished && !done)) this.clear();
    const { g, unit } = this;
    for (; this.dots < dots; this.dots++) {
      const d = this.kolam.dots[this.dots]!;
      const r = seeded(this.dots + 11);
      g.fillStyle = '#fff6e2';
      g.beginPath();
      g.arc(d.x * unit, d.y * unit, unit * 0.082, 0, 7);
      g.fill();
      this.spray(d.x * unit, d.y * unit, unit * 0.11, 9, r);
    }
    for (; this.grains < grains; this.grains++) {
      const p = this.pour[this.grains]!;
      const r = seeded(this.grains * 7 + 3);
      const thick = unit * (0.047 + 0.012 * Math.sin(this.grains * 0.13) + r() * 0.01);
      g.globalAlpha = 0.9;
      g.fillStyle = '#fffaf0';
      g.beginPath();
      g.arc(p.x * unit + (r() - 0.5) * unit * 0.016, p.y * unit, thick, 0, 7);
      g.fill();
      this.spray(p.x * unit, p.y * unit, unit * 0.078, 2, r);
    }
    if (done && !this.finished) {
      this.finished = true;
      if (this.red && this.kolam.kaavi) {
        // The red border goes under the flour already there.
        g.globalCompositeOperation = 'destination-over';
        g.strokeStyle = '#d8512c';
        g.lineWidth = unit * 0.13;
        g.lineJoin = g.lineCap = 'round';
        for (const s of this.kolam.kaavi) {
          g.beginPath();
          s.points.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p.x * unit, p.y * unit));
          g.stroke();
        }
        g.globalCompositeOperation = 'source-over';
      }
      for (const p of this.kolam.accents ?? []) this.marigold(p.x * unit, p.y * unit, unit * 0.2);
    }
  }

  private spray(x: number, y: number, spread: number, count: number, r: () => number) {
    const { g } = this;
    g.fillStyle = '#fff3da';
    for (let i = 0; i < count; i++) {
      const a = r() * Math.PI * 2;
      const far = spread * (0.55 + r() * 0.75);
      g.globalAlpha = 0.25 + r() * 0.5;
      const s = this.unit * (0.006 + r() * 0.012);
      g.fillRect(x + Math.cos(a) * far, y + Math.sin(a) * far, s, s);
    }
    g.globalAlpha = 1;
  }

  private marigold(x: number, y: number, size: number) {
    const { g } = this;
    for (const [ring, colour, petals] of [
      [1, '#d9730f', 13],
      [0.72, '#f0951c', 11],
      [0.44, '#ffbf3c', 8],
    ] as const) {
      g.fillStyle = colour;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2 + ring * 2;
        g.beginPath();
        g.arc(
          x + Math.cos(a) * size * ring * 0.72,
          y + Math.sin(a) * size * ring * 0.72,
          size * 0.32,
          0,
          7,
        );
        g.fill();
      }
    }
    g.fillStyle = '#ffd766';
    g.beginPath();
    g.arc(x, y, size * 0.26, 0, 7);
    g.fill();
  }
}
