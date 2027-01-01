import { GRAIN } from '@/components/layout/textures';
import { mixHex, tonesOf, type Paper } from '@naazhi/design';
import { kolamForDate, strandPath, type Kolam } from '@naazhi/kolam';

/** Share pictures are 4:5, the tallest shape chat apps show whole. */
const W = 1080;
const H = 1350;

function picture(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

interface Pen {
  readonly ctx: CanvasRenderingContext2D;
  text(
    words: string,
    x: number,
    y: number,
    size: number,
    options?: { weight?: number; colour?: string; align?: CanvasTextAlign; width?: number },
  ): number;
}

async function board(ground: string, ink: string): Promise<Pen & { canvas: HTMLCanvasElement }> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser cannot draw pictures.');
  const family = getComputedStyle(document.body).fontFamily;
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, W, H);
  const light = ctx.createLinearGradient(0, 0, W, H);
  light.addColorStop(0, 'rgb(255 255 255 / 0.2)');
  light.addColorStop(0.5, 'rgb(255 255 255 / 0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, W, H);
  const grain = await picture(GRAIN);
  if (grain) {
    ctx.fillStyle = ctx.createPattern(grain, 'repeat')!;
    ctx.fillRect(0, 0, W, H);
  }
  return {
    canvas,
    ctx,
    text(words, x, y, size, { weight = 600, colour = ink, align = 'left', width = W - 144 } = {}) {
      ctx.fillStyle = colour;
      ctx.textAlign = align;
      let fit = size;
      const set = () => (ctx.font = `${weight} semi-condensed ${fit}px ${family}`);
      set();
      // Smaller letters, not squeezed ones, when a line is too long.
      while (ctx.measureText(words).width > width && fit > 20) {
        fit -= 2;
        set();
      }
      ctx.fillText(words, x, y);
      return fit;
    },
  };
}

function drawKolam(
  ctx: CanvasRenderingContext2D,
  kolam: Kolam,
  {
    x,
    y,
    size,
    colour,
    weight = 0.09,
  }: { x: number; y: number; size: number; colour: string; weight?: number },
) {
  const unit = size / 2 / (kolam.reach + weight);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = weight * unit;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const d of kolam.dots) {
    ctx.beginPath();
    ctx.arc(d.x * unit, d.y * unit, weight * unit * 0.95, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of kolam.strands) ctx.stroke(new Path2D(strandPath(s, unit)));
  ctx.restore();
}

const finish = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('The picture was not made.'))),
      'image/png',
    ),
  );

export interface DayCard {
  readonly date: string;
  readonly special: boolean;
  readonly paper: Paper;
  readonly number: number;
  readonly weekday: string;
  readonly month: string;
  readonly tamilDate: string;
  readonly title: string | null;
  readonly star: string;
  readonly times: readonly {
    readonly name: string;
    readonly text: string;
    readonly rahu: boolean;
  }[];
  readonly foot: string;
}

/** The day's sheet as a picture: its paper, its number, its kolam, and the two times people ask for. */
export async function drawDayCard(card: DayCard): Promise<Blob> {
  const tones = tonesOf(card.paper);
  const { canvas, ctx, text } = await board(tones.ground, tones.ink);
  drawKolam(ctx, kolamForDate(card.date, card.special), {
    x: 800,
    y: 430,
    size: 760,
    colour: mixHex(tones.ink, tones.ground, 0.72),
  });
  // Tin along the top, where the pad is bound.
  const tin = ctx.createLinearGradient(0, 0, 0, 34);
  tin.addColorStop(0, '#8d9692');
  tin.addColorStop(1, '#565e5a');
  ctx.fillStyle = tin;
  ctx.fillRect(0, 0, W, 34);

  text(card.weekday, 72, 146, 74, { weight: 700 });
  text(card.month, W - 72, 146, 46, { align: 'right', width: 460 });
  text(String(card.number), 52, 640, 560, { weight: 800 });
  text(card.title ?? card.star, 72, 770, 78, { weight: 700 });
  text(card.title ? `${card.tamilDate}, ${card.star}` : card.tamilDate, 72, 836, 44);

  let y = 892;
  for (const time of card.times) {
    const height = 168;
    ctx.fillStyle = time.rahu ? tones.slab : '#ffcf63';
    ctx.fillRect(0, y, W, height);
    const colour = time.rahu ? tones.onSlab : '#331400';
    text(time.name, 72, y + 62, 42, { colour });
    text(time.text, 72, y + 136, 68, { colour, weight: 700 });
    y += height + 8;
  }
  text(card.foot, 72, H - 44, 34);
  return finish(canvas);
}

export interface NameCard {
  readonly name: string;
  readonly root: number;
  readonly title: string;
  readonly ruledBy: string;
  readonly graha: string;
  readonly working: string;
  readonly foot: string;
}

/** A name's kolam in rice flour on a red floor, with its number in the middle. */
export async function drawNameCard(card: NameCard): Promise<Blob> {
  const flour = '#fff3dc';
  const { canvas, ctx, text } = await board('#8e2f21', flour);
  const middle = { x: W / 2, y: 560 };
  const size = 900;
  drawKolam(ctx, kolamForDate(card.name.toLowerCase()), { ...middle, size, colour: flour });
  const glow = ctx.createRadialGradient(middle.x, middle.y, 120, middle.x, middle.y, 250);
  glow.addColorStop(0, 'rgb(142 47 33 / 1)');
  glow.addColorStop(1, 'rgb(142 47 33 / 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(middle.x - 260, middle.y - 260, 520, 520);
  const planet = await picture(`/portraits/${card.graha}.webp`);
  if (planet) ctx.drawImage(planet, middle.x - 190, middle.y - 190, 380, 380);
  ctx.shadowColor = 'rgb(40 8 2 / 0.9)';
  ctx.shadowBlur = 36;
  text(String(card.root), middle.x, middle.y + 98, 290, {
    align: 'center',
    weight: 800,
    colour: '#ffd36e',
  });
  ctx.shadowBlur = 0;
  text(card.name, W / 2, 1120, 96, { align: 'center', weight: 700 });
  text(`${card.title}, ${card.ruledBy}`, W / 2, 1186, 46, { align: 'center' });
  text(card.working, W / 2, 1244, 38, { align: 'center', colour: '#f3cfa8' });
  text(card.foot, W / 2, H - 40, 32, { align: 'center', colour: '#f3cfa8' });
  return finish(canvas);
}

/** A kolam drawn on a red floor, as it stands on the page. */
export async function drawKolamCard(
  kolam: CanvasImageSource,
  title: string,
  under: string,
): Promise<Blob> {
  const { canvas, ctx, text } = await board('#8e2f21', '#fff3dc');
  ctx.shadowColor = 'rgb(50 8 2 / 0.5)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 3;
  ctx.drawImage(kolam, 50, 50, W - 100, W - 100);
  ctx.shadowColor = 'transparent';
  text(title, W / 2, 1180, 64, { align: 'center', weight: 700 });
  text(under, W / 2, 1244, 40, { align: 'center', colour: '#f3cfa8' });
  text('naazhi.now', W / 2, H - 40, 32, { align: 'center', colour: '#f3cfa8' });
  return finish(canvas);
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Hands the picture to the phone's share sheet. False when this browser has none for pictures. */
export async function shareBlob(blob: Blob, filename: string, text: string): Promise<boolean> {
  const file = new File([blob], filename, { type: blob.type });
  if (!navigator.canShare?.({ files: [file] })) return false;
  await navigator.share({ text, files: [file] }).catch(() => undefined);
  return true;
}
