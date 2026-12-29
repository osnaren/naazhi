import { drawingAt, type Kolam } from '@naazhi/kolam';

const SIZE = 768;

/** Rice flour, seen from straight above. The river lays it flat on the stone. */
export class KolamTexture {
  readonly canvas = document.createElement('canvas');
  /** Where the hand is, -1..1 each way from the middle; y is towards the viewer. */
  hand = { x: 0, y: 0 };
  private shown = '';
  private source: Kolam | null = null;
  /** The same kolam with every line starting at its right side, where she sits. */
  private turned!: Kolam;

  constructor() {
    this.canvas.width = SIZE;
    this.canvas.height = SIZE;
  }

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
  draw(of: Kolam, drawn: number): boolean {
    const kolam = this.fromHer(of);
    // Two hundred and forty steps look like one movement and spare a phone the rest.
    const step = Math.round(drawn * 240);
    const key = `${kolam.seed}/${kolam.shape}/${kolam.rings}/${step}`;
    if (key === this.shown) return false;
    this.shown = key;
    const g = this.canvas.getContext('2d')!;
    const scale = (SIZE / 2 - 14) / kolam.reach;
    const at = (v: number) => SIZE / 2 + v * scale;
    const now = drawingAt(kolam, step / 240);
    this.hand = { x: (now.hand.x * scale * 2) / SIZE, y: (now.hand.y * scale * 2) / SIZE };
    g.clearRect(0, 0, SIZE, SIZE);
    g.strokeStyle = '#fff';
    g.fillStyle = '#fff';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = Math.max(5, scale * 0.085);
    kolam.dots.slice(0, now.dots).forEach((d) => {
      g.beginPath();
      g.arc(at(d.x), at(d.y), Math.max(5, scale * 0.075), 0, Math.PI * 2);
      g.fill();
    });
    kolam.strands.forEach((s, i) => {
      const count = Math.ceil(s.points.length * now.strands[i]!);
      if (count < 2) return;
      g.beginPath();
      s.points.slice(0, count).forEach((p, k) => {
        if (k) g.lineTo(at(p.x), at(p.y));
        else g.moveTo(at(p.x), at(p.y));
      });
      g.stroke();
    });
    return true;
  }
}
