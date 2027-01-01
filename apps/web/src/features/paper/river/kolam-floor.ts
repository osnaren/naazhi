import { drawingAt, type Kolam } from '@naazhi/kolam';
import type { Box } from './scene';

type Spot = { readonly x: number; readonly y: number };
/** From the kolam, -1..1 each way with y towards the viewer, to the screen in CSS pixels. */
export type OnFloor = (x: number, y: number) => Spot;

/** Share of a dot's own square that a line of flour is wide, and never thinner than this on screen. */
const LINE = 0.135;
const THINNEST = 1.15;

/**
 * The day's kolam in rice flour, drawn straight into the picture's perspective at the screen's own
 * sharpness, so a line stays a line however flat the floor lies.
 */
export class KolamFloor {
  readonly canvas = document.createElement('canvas');
  /** Where the canvas lies on the screen, in CSS pixels. */
  box: Box = { x: 0, y: 0, w: 0, h: 0 };
  /** Where the hand is, -1..1 each way from the middle. */
  hand = { x: 1, y: 0 };
  private shown = '';
  private source: Kolam | null = null;
  /** The same kolam with every line starting at its right side, where she sits. */
  private turned!: Kolam;

  private fromHer(kolam: Kolam): Kolam {
    if (this.source === kolam) return this.turned;
    this.source = kolam;
    const strands = kolam.strands.map((s) => {
      const ring = s.points.slice(0, -1);
      const start = ring.reduce((best, p, i) => (p.x > ring[best]!.x ? i : best), 0);
      const points = [...ring.slice(start), ...ring.slice(0, start)];
      return { ...s, points: [...points, points[0]!] };
    });
    return (this.turned = { ...kolam, strands });
  }

  /** Draws the kolam so far. Says whether anything changed. */
  draw(of: Kolam, drawn: number, floor: OnFloor, ratio: number): boolean {
    const kolam = this.fromHer(of);
    const corners = [floor(-1, -1), floor(1, -1), floor(-1, 1), floor(1, 1)];
    const edge = 4;
    // Whole pixels of the screen, so nothing is smeared between two of them.
    const snap = (v: number) => Math.floor(v * ratio) / ratio;
    const x = snap(Math.min(...corners.map((c) => c.x)) - edge);
    const y = snap(corners[0]!.y - edge);
    const width = Math.ceil((Math.max(...corners.map((c) => c.x)) + edge - x) * ratio);
    const height = Math.ceil((corners[2]!.y + edge - y) * ratio);
    this.box = { x, y, w: width / ratio, h: height / ratio };

    // Two hundred and forty steps look like one movement and spare a phone the rest.
    const step = Math.round(drawn * 240);
    const shown = [
      kolam.seed,
      kolam.shape,
      kolam.rings,
      step,
      ratio,
      ...corners.flatMap((c) => [(c.x - x).toFixed(2), (c.y - y).toFixed(2)]),
    ].join('/');
    if (shown === this.shown) return false;
    this.shown = shown;

    const now = drawingAt(kolam, step / 240);
    const unit = 1 / kolam.reach;
    this.hand = { x: now.hand.x * unit, y: now.hand.y * unit };
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    const g = this.canvas.getContext('2d')!;
    g.setTransform(ratio, 0, 0, ratio, -x * ratio, -y * ratio);
    g.clearRect(x, y, width / ratio, height / ratio);
    g.strokeStyle = g.fillStyle = '#fff';
    g.lineCap = 'round';

    // A round pinch of flour on the floor is an oval on the screen: this wide, this high.
    const pinch = (px: number, py: number, size: number) => {
      const at = floor(px, py);
      return {
        at,
        rx: Math.abs(floor(px + size, py).x - at.x),
        ry: Math.abs(floor(px, py + size).y - at.y),
      };
    };
    for (const d of kolam.dots.slice(0, now.dots)) {
      const { at, rx, ry } = pinch(d.x * unit, d.y * unit, LINE * 0.72 * unit);
      g.beginPath();
      g.ellipse(at.x, at.y, Math.max(rx, 0.95), Math.max(ry, 0.7), 0, 0, Math.PI * 2);
      g.fill();
    }
    kolam.strands.forEach((s, i) => {
      const count = Math.ceil(s.points.length * now.strands[i]!);
      let last: Spot | null = null;
      for (const p of s.points.slice(0, count)) {
        const { at, rx, ry } = pinch(p.x * unit, p.y * unit, LINE * 0.5 * unit);
        if (last) {
          const dx = at.x - last.x;
          const dy = at.y - last.y;
          const long = Math.hypot(dx, dy) || 1;
          // How thick that oval pinch is, seen across the way the line runs.
          g.lineWidth = Math.max(THINNEST, 2 * Math.hypot((rx * dy) / long, (ry * dx) / long));
          g.beginPath();
          g.moveTo(last.x, last.y);
          g.lineTo(at.x, at.y);
          g.stroke();
        }
        last = at;
      }
    });
    return true;
  }
}
