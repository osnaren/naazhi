/**
 * Brings finished paintings into the app.
 *
 *   pnpm --filter @naazhi/web art
 *
 * Reads docs/prompts/finished, cuts out backgrounds, lines the four lights of the river up with
 * each other, writes small files to public/art and lists them in the river's art.json. Run it as
 * often as you like: it always starts from the finished pictures.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const FROM = process.argv[2] ?? join(WEB, '../../docs/prompts/finished');
const TO = join(WEB, 'public/art');
const LIST = join(WEB, 'src/features/paper/river/art.json');

/** Where things are in the pictures if they follow the prompts. `place.json` can correct them. */
const SHAPES = {
  tall: { width: 1024, height: 1536, horizon: 0.52, landing: 0.72, prefix: 'river' },
  wide: { width: 1536, height: 1024, horizon: 0.55, landing: 0.8, prefix: 'river-wide' },
};
const HOURS = ['dawn', 'day', 'dusk', 'night'];
const CUTOUTS = ['kolam-woman', 'ranganatha', 'wedding', 'pongal', 'leaf-lamp', 'olai-bundle'];

const files = new Map();
for (const name of readdirSync(FROM)) {
  const { name: base, ext } = parse(name);
  if (/^\.(png|jpe?g|webp)$/i.test(ext)) files.set(base.toLowerCase(), join(FROM, name));
}
const placeFile = join(FROM, 'place.json');
const place = existsSync(placeFile) ? JSON.parse(readFileSync(placeFile, 'utf8')) : {};
mkdirSync(TO, { recursive: true });

const raw = (image) => image.raw().toBuffer({ resolveWithObject: true });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const step = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Edges only, so the same place can be compared in two different lights. */
async function edges(input, width, height) {
  const { data } = await raw(
    sharp(input).resize(width, height, { fit: 'cover' }).removeAlpha().greyscale().normalise(),
  );
  const out = new Float32Array(width * height);
  for (let y = 1; y < height - 1; y++)
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      out[i] = Math.hypot(data[i + 1] - data[i - 1], data[i + width] - data[i - width]);
    }
  return out;
}

/** How far a repainted picture has slipped from the first one, in small pixels. */
function slip(a, b, width, height, reach = 14) {
  let best = { score: -Infinity, dx: 0, dy: 0 };
  for (let dy = -reach; dy <= reach; dy++)
    for (let dx = -reach; dx <= reach; dx++) {
      let score = 0;
      for (let y = reach + 1; y < height * 0.62; y += 2)
        for (let x = reach + 1; x < width - reach - 1; x += 2)
          score += a[y * width + x] * b[(y + dy) * width + x + dx];
      if (score > best.score) best = { score, dx, dy };
    }
  return best;
}

/** Red is open sky, green water, blue stone. Lets the app put real stars behind painted palms. */
async function maskFor(input, shape) {
  const w = shape.width / 4;
  const h = shape.height / 4;
  const { data } = await raw(sharp(input).resize(w, h, { fit: 'cover' }).removeAlpha().blur(0.8));
  const sky = new Uint8Array(w * h);
  const queue = [];
  for (let x = 0; x < w; x++) {
    sky[x] = 1;
    queue.push(x);
  }
  const far = (i, j) =>
    Math.abs(data[i * 3] - data[j * 3]) +
    Math.abs(data[i * 3 + 1] - data[j * 3 + 1]) +
    Math.abs(data[i * 3 + 2] - data[j * 3 + 2]);
  while (queue.length) {
    const i = queue.pop();
    const x = i % w;
    const y = (i - x) / w;
    for (const [nx, ny] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ]) {
      const j = ny * w + nx;
      if (nx < 0 || nx >= w || ny < 0 || ny > h * shape.horizon || sky[j]) continue;
      if (far(i, j) > 15) continue;
      sky[j] = 1;
      queue.push(j);
    }
  }
  const out = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const v = y / h;
      const water = step(shape.horizon - 0.004, shape.horizon + 0.01, v);
      const stone = step(shape.landing - 0.006, shape.landing + 0.008, v);
      out[i * 3] = sky[i] * 255;
      out[i * 3 + 1] = water * (1 - stone) * 255;
      out[i * 3 + 2] = stone * 255;
    }
  return sharp(out, { raw: { width: w, height: h, channels: 3 } }).blur(0.7);
}

async function river(kind) {
  const shape = { ...SHAPES[kind], ...place[kind] };
  const first = files.get(`${shape.prefix}-dawn`);
  if (!first) return null;
  const small = [shape.width / 2, shape.height / 2];
  const wanted = await edges(first, ...small);
  const hours = {};
  for (const hour of HOURS) {
    const file = files.get(`${shape.prefix}-${hour}`);
    if (!file) continue;
    const off =
      hour === 'dawn' ? { dx: 0, dy: 0 } : slip(wanted, await edges(file, ...small), ...small);
    // Paint a little larger, then take the part that lines up, so no edge is ever empty.
    const pad = 32;
    const big = await sharp(file)
      .resize(shape.width, shape.height, { fit: 'cover' })
      .removeAlpha()
      .extend({ top: pad, bottom: pad, left: pad, right: pad, extendWith: 'copy' })
      .toBuffer();
    const name = `${shape.prefix}-${hour}.webp`;
    await sharp(big)
      .extract({
        left: pad + off.dx * 2,
        top: pad + off.dy * 2,
        width: shape.width,
        height: shape.height,
      })
      .webp({ quality: 84 })
      .toFile(join(TO, name));
    hours[hour] = `/art/${name}`;
    console.log(`  ${name}${off.dx || off.dy ? `, moved ${off.dx * 2}, ${off.dy * 2} px` : ''}`);
  }
  const mask = `${shape.prefix}-mask.webp`;
  await (await maskFor(first, shape)).webp({ lossless: true }).toFile(join(TO, mask));
  const { horizon, landing } = shape;
  return { mask: `/art/${mask}`, hours, horizon, landing };
}

/** Takes the plain background away: already clear, flat green, or black for things made of light. */
async function cutOut(name, file) {
  const { data, info } = await raw(
    sharp(file).resize(1400, 1400, { fit: 'inside', withoutEnlargement: true }).ensureAlpha(),
  );
  const { width, height } = info;
  const corner = [0, 1, 2, 3].map((c) => data[(width * 3 + 3) * 4 + c]);
  const clear = corner[3] < 20;
  const green = !clear && corner[1] > corner[0] + 24 && corner[1] > corner[2] + 24;
  const black = !clear && Math.max(corner[0], corner[1], corner[2]) < 26;
  if (!clear && !green && !black)
    throw new Error(`${name}: the background is neither clear, flat green nor black`);
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    if (green) {
      const away = Math.abs(r - corner[0]) + Math.abs(g - corner[1]) + Math.abs(b - corner[2]);
      const spill = g - Math.max(r, b);
      const alpha = Math.max(step(40, 120, away), step(46, 14, spill)) * step(24, 70, away);
      data[i + 3] = alpha * 255;
      // Green light that fell on the edges of the figure.
      if (spill > 0 && alpha < 1) data[i + 1] = Math.max(r, b);
    } else if (black) {
      const light = Math.max(r, g, b) / 255;
      // Never darker than the sky behind it: faint light only adds, full paint covers.
      const alpha = clamp(light * 1.9);
      const lift = alpha > 0.01 ? 1 / alpha : 0;
      data[i] = clamp(r * lift, 0, 255);
      data[i + 1] = clamp(g * lift, 0, 255);
      data[i + 2] = clamp(b * lift, 0, 255);
      data[i + 3] = alpha * 255;
    }
  }
  const cut = sharp(data, { raw: { width, height, channels: 4 } });
  const box = { l: width, t: height, r: 0, b: 0 };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3] > 40) {
        box.l = Math.min(box.l, x);
        box.r = Math.max(box.r, x);
        box.t = Math.min(box.t, y);
        box.b = Math.max(box.b, y);
      }
  const w = box.r - box.l + 1;
  const h = box.b - box.t + 1;
  const out = await cut
    .extract({ left: box.l, top: box.t, width: w, height: h })
    .resize(1100, 1100, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 92 })
    .toFile(join(TO, `${name}.webp`));
  const entry = { src: `/art/${name}.webp`, width: out.width, height: out.height };
  if (name === 'kolam-woman') {
    // Her fingers are the furthest thing to the left in the lower half of the picture.
    let hand = [1, 0.85];
    for (let y = Math.floor(h * 0.55); y < h; y++)
      for (let x = 0; x < hand[0] * w; x++)
        if (data[((box.t + y) * width + box.l + x) * 4 + 3] > 150) {
          hand = [x / w, y / h];
          break;
        }
    entry.hand = place.hand ?? hand.map((v) => Math.round(v * 1000) / 1000);
  }
  console.log(`  ${name}.webp, ${clear ? 'clear' : green ? 'green' : 'black'} background`);
  return entry;
}

const art = { river: {}, cutouts: {}, wall: null };
const waiting = [];
for (const kind of Object.keys(SHAPES)) {
  const found = await river(kind);
  if (found) art.river[kind] = found;
  const { prefix } = SHAPES[kind];
  for (const hour of kind === 'tall' ? HOURS : ['dawn', 'night'])
    if (!files.has(`${prefix}-${hour}`)) waiting.push(`${prefix}-${hour}`);
}
for (const name of CUTOUTS) {
  const file = files.get(name);
  if (file) art.cutouts[name] = await cutOut(name, file);
  else waiting.push(name);
}
const wall = files.get('home-wall');
if (wall) {
  await sharp(wall)
    .resize(1080, 1620, { fit: 'cover' })
    .webp({ quality: 82 })
    .toFile(join(TO, 'home-wall.webp'));
  art.wall = '/art/home-wall.webp';
  console.log('  home-wall.webp');
} else waiting.push('home-wall');

writeFileSync(LIST, `${JSON.stringify(art, null, 2)}\n`);
console.log(waiting.length ? `Still drawn in code: ${waiting.join(', ')}` : 'All 13 are in.');
