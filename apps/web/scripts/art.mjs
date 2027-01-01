/**
 * Brings finished paintings into the app.
 *
 *   pnpm --filter @naazhi/web art
 *
 * Reads docs/prompts/finished, cuts out backgrounds, lines the four lights of the river up with
 * each other, writes small files to public/art and lists them in the river's art.json. Run it as
 * often as you like: it always starts from the finished pictures, and keeps what is already in the
 * app when its original is not at hand.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const FROM = process.argv[2] ?? join(WEB, '../../docs/prompts/finished');
const TO = join(WEB, 'public/art');
const LIST = join(WEB, 'src/features/paper/river/art.json');

/**
 * Where things are in the pictures, as shares of their size: the far bank, the edge of the stone,
 * and how far in from the left the pillar stands still. `place.json` can correct them.
 */
const SHAPES = {
  tall: { width: 1024, height: 1536, horizon: 0.56, landing: 0.7, still: 0.1, prefix: 'river' },
  wide: {
    width: 1536,
    height: 1024,
    horizon: 0.55,
    landing: 0.76,
    still: 0.046,
    prefix: 'river-wide',
  },
};
const HOURS = ['dawn', 'day', 'dusk', 'night'];
const CUTOUTS = ['kolam-woman', 'ranganatha', 'wedding', 'pongal', 'leaf-lamp', 'olai-bundle'];

const files = new Map();
for (const name of readdirSync(FROM)) {
  const { name: base, ext } = parse(name);
  if (/^\.(png|jpe?g|webp)$/i.test(ext)) files.set(base.toLowerCase(), join(FROM, name));
}
const placeFile = join(FROM, 'place.json');
// A rasi's drawing or a special day's painting needs no line here: its name says what it is for.
for (const name of files.keys()) if (/^(rasi|day)-[a-z-]+$/.test(name)) CUTOUTS.push(name);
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
      // Water moves; the pillar in front of it must not.
      const open = step(shape.still - 0.006, shape.still + 0.012, x / w);
      const water = step(shape.horizon - 0.004, shape.horizon + 0.012, v) * open;
      const stone = step(shape.landing - 0.006, shape.landing + 0.008, v);
      out[i * 3] = sky[i] * 255;
      out[i * 3 + 1] = water * (1 - stone) * 255;
      out[i * 3 + 2] = stone * 255;
    }
  return sharp(out, { raw: { width: w, height: h, channels: 3 } }).blur(0.7);
}

/**
 * Lights across a river end at its edge. The paintings carry them on over the stone in long
 * stripes, so there each row is evened out sideways: the grain and the joints stay, and of the
 * stripes only a faint warmth.
 */
function dryStone(data, width, height, shape) {
  const from = Math.round(width * shape.still);
  const wide = width - from;
  const even = (row, reach) => {
    const sums = new Float64Array(wide + 1);
    for (let x = 0; x < wide; x++) sums[x + 1] = sums[x] + row[x];
    return row.map((_, x) => {
      const [a, b] = [Math.max(0, x - reach), Math.min(wide, x + reach + 1)];
      return (sums[b] - sums[a]) / (b - a);
    });
  };
  const near = Math.round(shape.height * 0.011);
  const far = Math.round(shape.height * 0.17);
  for (let y = Math.floor(height * shape.landing); y < height; y++) {
    const begun = step(shape.landing + 0.001, shape.landing + 0.012, y / height);
    for (const c of [0, 1, 2]) {
      const at = (x) => (y * width + from + x) * 3 + c;
      const row = Float64Array.from({ length: wide }, (_, x) => data[at(x)]);
      const light = even(even(row, near), near);
      const around = even(light, far);
      const base = even(
        light.map((v, x) => Math.min(v, around[x])),
        far,
      );
      for (let x = 0; x < wide; x++) {
        const over = Math.min(1, base[x] / Math.max(1, light[x]));
        data[at(x)] = row[x] * (1 - (1 - over) * 0.93 * begun * step(0, 40, x));
      }
    }
  }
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
    const { data, info } = await raw(
      sharp(big).extract({
        left: pad + off.dx * 2,
        top: pad + off.dy * 2,
        width: shape.width,
        height: shape.height,
      }),
    );
    // Sunlight by day is even already.
    if (hour !== 'day') dryStone(data, info.width, info.height, shape);
    await sharp(data, { raw: info }).webp({ quality: 84 }).toFile(join(TO, name));
    hours[hour] = `/art/${name}`;
    console.log(`  ${name}${off.dx || off.dy ? `, moved ${off.dx * 2}, ${off.dy * 2} px` : ''}`);
  }
  const mask = `${shape.prefix}-mask.webp`;
  await (await maskFor(first, shape)).webp({ lossless: true }).toFile(join(TO, mask));
  const { horizon, landing } = shape;
  return { mask: `/art/${mask}`, hours, horizon, landing };
}

/**
 * Which pixels of a glowing figure are the figure: all that the outside cannot reach through black,
 * so also the dark lines and shadows inside it. The edge is followed closely, or a rim of the black
 * background would come along. Below `until` (a share of the height) it is only cloud.
 */
async function solidPart(data, width, height, until) {
  const light = Buffer.alloc(width * height);
  for (let i = 0; i < light.length; i++)
    light[i] = Math.max(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
  const one = { raw: { width, height, channels: 1 } };
  // Just soft enough that grain in the painting leaves no holes to slip through.
  const { data: even } = await raw(sharp(light, one).blur(1).toColourspace('b-w'));
  const outside = new Uint8Array(width * height);
  const queue = [0];
  outside[0] = 1;
  while (queue.length) {
    const i = queue.pop();
    const x = i % width;
    for (const j of [x > 0 && i - 1, x < width - 1 && i + 1, i - width, i + width])
      if (j !== false && j >= 0 && j < outside.length && !outside[j] && even[j] < 62) {
        outside[j] = 1;
        queue.push(j);
      }
  }
  const inside = Buffer.alloc(width * height);
  for (let i = 0; i < inside.length; i++) inside[i] = outside[i] ? 0 : 255;
  // One pixel in from there, with a soft edge. Sharp keeps only the last blur of a chain.
  const { data: soft } = await raw(sharp(inside, one).blur(1.6).toColourspace('b-w'));
  // The glow round the figure dims to brown before it ends. Near the edge, dim and warm is glow.
  const { data: deep } = await raw(sharp(inside, one).blur(13).toColourspace('b-w'));
  const glow = (i) => {
    const [r, , b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
    const low = step(0.33, 0.37, i / light.length); // the hoods above are dark brown themselves
    return low * (1 - step(0.8, 0.97, deep[i] / 255)) * step(0.95, 1.25, r / (b + 1));
  };
  for (let i = 0; i < soft.length; i++)
    soft[i] =
      clamp((soft[i] - 150) / 90) *
      255 *
      (1 - glow(i) * step(0.62, 0.34, light[i] / 255)) *
      step(until + 0.05, until - 0.06, Math.floor(i / width) / height) *
      step(0.1, 0.16, (i % width) / width) *
      step(0.9, 0.85, (i % width) / width);
  return soft;
}

/** Takes the plain background away: already clear, flat green, or black for things made of light. */
async function cutOut(name, file) {
  const { data, info } = await raw(
    sharp(file).resize(1400, 1400, { fit: 'inside', withoutEnlargement: true }).ensureAlpha(),
  );
  const { width, height } = info;
  // Soft cut-outs often carry a faint haze where they should be empty, and stop just short of solid.
  for (let i = 3; i < data.length; i += 4) data[i] = clamp((data[i] - 26) / 218) * 255;
  const corner = [0, 1, 2, 3].map((c) => data[(width * 3 + 3) * 4 + c]);
  const clear = corner[3] < 20;
  const green = !clear && corner[1] > corner[0] + 24 && corner[1] > corner[2] + 24;
  const black = !clear && Math.max(corner[0], corner[1], corner[2]) < 26;
  if (!clear && !green && !black)
    throw new Error(`${name}: the background is neither clear, flat green nor black`);
  const body = black ? await solidPart(data, width, height, place[name]?.solid ?? 0.62) : null;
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
      // Painted black is never quite black, and cloud must be gone before the picture ends.
      const [x, y] = [(i / 4) % width, Math.floor(i / 4 / width)];
      const rim = Math.min(x / width, 1 - x / width, y / height, 1 - y / height);
      const light = clamp((Math.max(r, g, b) / 255 - 0.035) / 0.965) * step(0.012, 0.1, rim);
      // Faint light only adds to the sky behind it. The figure itself is painted solid.
      const glow = clamp(light * 1.12);
      const alpha = Math.max(glow, body[i / 4] / 255);
      const lift = alpha > 0.01 ? 1 / alpha : 0;
      // Cloud keeps some white in it, so it reads as cloud against a pale morning too.
      const milk = (1 - body[i / 4] / 255) * 0.34;
      for (const [c, v] of [r, g, b].entries())
        data[i + c] = clamp(v * lift, 0, 255) * (1 - milk) + 255 * milk;
      data[i + 3] = alpha * 255;
    }
  }
  const cut = sharp(data, { raw: { width, height, channels: 4 } });
  const box = { l: width, t: height, r: 0, b: 0 };
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      // Faint cloud belongs to the picture too: cut through it and it ends in a straight line.
      if (data[(y * width + x) * 4 + 3] > (black ? 1 : 40)) {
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
    // Where the flour lands, measured on the whole picture.
    const [x, y] = place.hand ?? [0.085, 0.847];
    entry.hand = [(x * width - box.l) / w, (y * height - box.t) / h].map(
      (v) => Math.round(v * 1000) / 1000,
    );
  }
  console.log(`  ${name}.webp, ${clear ? 'clear' : green ? 'green' : 'black'} background`);
  return entry;
}

const art = JSON.parse(readFileSync(LIST, 'utf8'));
const waiting = [];
for (const kind of Object.keys(SHAPES)) {
  const found = await river(kind);
  if (found) art.river[kind] = found;
  for (const hour of HOURS)
    if (!art.river[kind]?.hours[hour]) waiting.push(`${SHAPES[kind].prefix}-${hour}`);
}
for (const name of CUTOUTS) {
  const file = files.get(name);
  if (file) art.cutouts[name] = await cutOut(name, file);
  else if (!art.cutouts[name]) waiting.push(name);
}
const wall = files.get('home-wall');
if (wall) {
  await sharp(wall)
    .resize(1080, 1620, { fit: 'cover' })
    .webp({ quality: 82 })
    .toFile(join(TO, 'home-wall.webp'));
  // A wide room needs more wall than was painted: each edge is carried on by its own reflection.
  const plain = await sharp(wall).resize(1080, 1620, { fit: 'cover' }).toBuffer();
  for (const [side, left] of [
    ['left', 0],
    ['right', 810],
  ]) {
    const strip = await sharp(plain).extract({ left, top: 0, width: 270, height: 1620 }).toBuffer();
    const back = await sharp(strip).flop().toBuffer();
    const [first, second] = side === 'left' ? [strip, back] : [back, strip];
    await sharp({ create: { width: 540, height: 1620, channels: 3, background: '#7fa594' } })
      .composite([
        { input: first, left: 0, top: 0 },
        { input: second, left: 270, top: 0 },
      ])
      .webp({ quality: 78 })
      .toFile(join(TO, `home-wall-${side}.webp`));
  }
  art.wall = '/art/home-wall.webp';
  console.log('  home-wall.webp');
} else if (!art.wall) waiting.push('home-wall');

writeFileSync(LIST, `${JSON.stringify(art, null, 2)}\n`);
console.log(waiting.length ? `Not here yet: ${waiting.join(', ')}` : 'Every picture is in.');
