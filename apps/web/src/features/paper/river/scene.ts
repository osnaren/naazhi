import type { DayArt, RiverDrift } from '@naazhi/content';
import type { Kolam } from '@naazhi/kolam';
import { ART, type Cutout, type PictureShape, type RiverHour } from './art';

/*
 * Where everything stands in the river. The moving river and the still one both take it from here,
 * so they are the same picture.
 */

/** A box in CSS pixels, from the top left of the canvas. */
export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export interface RiverLamp {
  /** Naazhigai ahead of now. 0 is passing the viewer. */
  readonly ahead: number;
  readonly tone: 'quiet' | 'good' | 'plain';
  readonly seed: number;
}

export interface RiverFrame {
  /** Width at the left of the view that a sheet of paper covers. Scenes stand clear of it. */
  readonly covered: number;
  /** Height at the bottom of the view that controls cover. Nobody's feet go under it. */
  readonly below: number;
  /** Seconds, for movement only. */
  readonly time: number;
  /** Hours after sunrise on a twelve-hour day. */
  readonly hour: number;
  /** 0..1, 0.5 is full. */
  readonly moonPhase: number;
  readonly mist: number;
  readonly drift: RiverDrift;
  readonly lamps: readonly RiverLamp[];
  /** 0..1 as Rahu Kalam settles over the river. */
  readonly quiet: number;
  /** The kolam on the landing, and how much of it is drawn, 0..1. */
  readonly kolam: { readonly of: Kolam; readonly drawn: number } | null;
  /** Paintings of the day. */
  readonly art: readonly DayArt[];
  /**
   * 0..1, how far a figure in the sky has come. The Lord resting on the clouds is shown whole or not
   * at all, so never through the cut-out of a number.
   */
  readonly sky: number;
  /** The tall picture on an upright phone, the wide one elsewhere. */
  readonly shape: PictureShape;
  /** Where the scene sits. The picture is drawn only inside `clip`. */
  readonly view: Box;
  readonly clip: Box;
  readonly tilt: readonly [number, number];
  /**
   * Lamps the visitor set afloat: age in seconds and a side offset. One that has a place stays in
   * it: on a still picture nothing drifts, and on a day with people it stands lit at their feet.
   */
  readonly floated: readonly {
    readonly age: number;
    readonly side: number;
    readonly place?: number;
  }[];
  readonly ripples: readonly { readonly x: number; readonly y: number; readonly age: number }[];
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/**
 * The two pictures. Everything in the scene is placed by its spot in the picture, so the scene
 * drawn in code and the painted one line up. `aspect` is height over width.
 */
export const PICTURES = {
  tall: { aspect: 1.5, horizon: 0.56, landing: 0.7, focus: [0.54, 0.5], lamp: 0.11 },
  wide: { aspect: 2 / 3, horizon: 0.55, landing: 0.76, focus: [0.56, 0.5], lamp: 0.062 },
} as const;

/** Side to side path of the lamps as they come down the river, near = 1. */
const COURSE = {
  tall: [
    [0, 0.62],
    [0.08, 0.6],
    [0.18, 0.47],
    [0.3, 0.55],
    [0.52, 0.46],
    [0.8, 0.36],
    [1, 0.32],
    [1.6, 0.1],
  ],
  wide: [
    [0, 0.68],
    [0.06, 0.66],
    [0.14, 0.58],
    [0.24, 0.5],
    [0.38, 0.45],
    [0.58, 0.4],
    [0.8, 0.34],
    [1, 0.3],
    [1.6, 0.12],
  ],
} as const;

/**
 * Where the kolam lies on the stone, in shares of the picture: its middle, sideways from the middle
 * of the picture, half its width there, and its far and near edges. On a phone it leaves room for
 * the woman.
 */
const KOLAM_SPOT = {
  tall: { x: -0.063, half: 0.134, far: 0.722, near: 0.85 },
  wide: { x: 0.04, half: 0.125, far: 0.79, near: 0.925 },
} as const;

/** Which two paintings the hour falls between, and how far. */
export function hoursAround(hour: number): readonly [RiverHour, RiverHour, number] {
  const marks: readonly (readonly [number, RiverHour])[] = [
    [-6, 'night'],
    [-1.5, 'night'],
    [-0.2, 'dawn'],
    [0.5, 'dawn'],
    [2.2, 'day'],
    [10, 'day'],
    [11.8, 'dusk'],
    [12.4, 'dusk'],
    [13.7, 'night'],
    [18, 'night'],
  ];
  const h = clamp(hour, -6, 17.99);
  let i = 0;
  while (h >= marks[i + 1]![0]) i++;
  const [from, a] = marks[i]!;
  const [to, b] = marks[i + 1]!;
  const t = (h - from) / (to - from);
  return [a, b, t * t * (3 - 2 * t)];
}

/** Anyone standing on the landing today. */
export const peopleOn = (art: readonly DayArt[]) =>
  art.find((a) => a.place === 'landing' && ART.cutouts[a.file]);

/** The part of the picture a box shows: it always covers the box, cropping what is left over. */
export function framing(view: Box, shape: PictureShape, art: readonly DayArt[] = [], below = 0) {
  const painted = ART.river[shape];
  const pic = {
    ...PICTURES[shape],
    ...(painted && { horizon: painted.horizon, landing: painted.landing }),
  };
  // As the controls open on a phone the picture comes a little closer, which leaves more stone
  // above them. A god in the sky needs that sky, so then it stays.
  const up = clamp(below / (view.h * 0.17));
  const closer = shape === 'tall' && !art.some((a) => a.place === 'sky') ? up : 0;
  const across = Math.max(view.w, view.h / pic.aspect) * (1 + 0.1 * closer);
  const fx = view.w / across;
  const fy = view.h / (across * pic.aspect);
  const left = clamp(pic.focus[0] - fx / 2, 0, 1 - fx);
  let top = mix(clamp(pic.focus[1] - fy / 2, 0, 1 - fy), 1 - fy, closer);
  const short = shape === 'wide' && fy < 0.86;
  if (short) {
    // Feet and kolam first, then the head of the tower; a god in the sky is shown whole.
    const people = peopleOn(art);
    const sky = art.some((a) => a.place === 'sky');
    top = people ? 0.905 - fy : sky ? 0.05 : Math.min(0.225, 0.92 - fy);
    top = clamp(top, 0, 1 - fy);
  }
  const usual = KOLAM_SPOT[shape];
  // Controls, or a low view, may cover the near edge of the stone. The kolam ends before that.
  const seen = top + (1 - (below + 6) / view.h) * fy;
  const near = Math.max(
    usual.far + 0.045,
    below || short ? Math.min(usual.near, seen) : usual.near,
  );
  const spot = { ...usual, near };
  const [y0, y1] = [spot.far - pic.horizon, spot.near - pic.horizon];
  const at = (x: number, y: number) => ({
    x: view.x + ((x - left) / fx) * view.w,
    y: view.y + ((y - top) / fy) * view.h,
  });
  return {
    ...pic,
    /** Width of the whole picture in CSS pixels. */
    across,
    left,
    top,
    fx,
    fy,
    short,
    /** Where the kolam lies on the stone. */
    spot,
    edge: (pic.landing - pic.horizon) * pic.aspect,
    at,
    /** The kolam's own floor: -1..1 each way, y towards the viewer, to CSS pixels. */
    floor: (x: number, y: number) => {
      const deep = 1 / mix(1 / y0, 1 / y1, (y + 1) / 2);
      const middle = 2 / (1 / y0 + 1 / y1);
      return at(0.5 + ((spot.x + x * spot.half) * deep) / middle, pic.horizon + deep);
    },
  };
}
export type Framing = ReturnType<typeof framing>;

/** Where a lamp floats, in CSS pixels. Lamps keep to the water and slip away past the landing. */
export function lampAt(f: Framing, shape: PictureShape, ahead: number, side = 0) {
  const near = 1 / (1 + Math.max(ahead, -1.6) * (shape === 'tall' ? 0.27 : 0.215));
  const course = COURSE[shape];
  let i = 0;
  while (i < course.length - 2 && near > course[i + 1]![0]) i++;
  const [x1, y1] = course[i]!;
  const [x2, y2] = course[i + 1]!;
  const t = clamp((near - x1) / (x2 - x1));
  const s = mix(y1, y2, t * t * (3 - 2 * t));
  const depth = f.edge * Math.min(0.86, 0.66 * Math.pow(near, 0.92));
  const spot = f.at(s + side * f.lamp * near * 0.55, f.horizon + depth / f.aspect);
  return { ...spot, near, size: f.across * f.lamp * near };
}

/** The view without what covers its left side. */
const openOf = (frame: Pick<RiverFrame, 'view' | 'covered'>) => ({
  x: frame.view.x + frame.covered,
  w: frame.view.w - frame.covered,
});

/** The painting in the sky stands above the tower, or beside it where the sky is low. */
export function skyBox(frame: RiverFrame, f: Framing, cut: Cutout): Box {
  const { view } = frame;
  const top = view.y + view.h * 0.02;
  if (f.short) {
    const x = view.x + view.w * 0.03;
    const w = f.at(0.63, 0).x - x;
    const h = Math.min(f.at(0, 0.36).y - top, (w * 0.86 * cut.height) / cut.width);
    const wide = (h * cut.width) / cut.height;
    return { x: x + (w - wide) / 2, y: top, w: wide, h };
  }
  const open = openOf(frame);
  // Above the tower, never over it.
  const roof = f.at(0, frame.shape === 'tall' ? 0.262 : 0.215).y;
  const h = Math.min((roof - top) * 0.98, (open.w * 0.86 * cut.height) / cut.width);
  const w = (h * cut.width) / cut.height;
  return { x: open.x + (open.w - w) / 2, y: roof - h, w, h };
}

/** Whoever has come to the landing, feet on the stone. */
export function peopleBox(frame: RiverFrame, f: Framing, art: DayArt, cut: Cutout): Box {
  const open = openOf(frame);
  const share = f.short ? Math.min(0.5, art.height * 1.4) : art.height;
  const h = Math.min(frame.view.h * share, (open.w * 0.98 * cut.height) / cut.width);
  const w = (h * cut.width) / cut.height;
  const stone = f.at(0, f.landing + (1 - f.landing) * 0.42).y;
  // Room for a lamp between their feet and the controls, but never off the stone into the water.
  const room = frame.view.y + frame.view.h - frame.below - f.across * f.lamp * 0.5;
  const feet = frame.below ? Math.max(f.at(0, f.landing + 0.02).y, Math.min(stone, room)) : stone;
  return { x: open.x + (open.w - w) / 2, y: feet - h, w, h };
}

/** The washed part of the floor, a little wider than the kolam. */
export function dampBox(f: Framing): Box {
  const [a, b, c] = [f.floor(-1, 1), f.floor(1, 1), f.floor(0, -1)];
  const [w, h] = [(b.x - a.x) * 1.34, (a.y - c.y) * 1.5];
  return { x: (a.x + b.x) / 2 - w / 2, y: (a.y + c.y) / 2 - h * 0.48, w, h };
}

/** Flour is white before anything else, and takes only a little of the hour. */
export const flourIn = (near: readonly [number, number, number]) =>
  [mix(near[0], 1, 0.7), mix(near[1], 0.98, 0.7), mix(near[2], 0.94, 0.7)].map((v) =>
    Math.min(1, v),
  ) as [number, number, number];

/** She sits beside the kolam, and every line starts and ends at her fingers. */
export function womanBox(f: Framing, shape: PictureShape, cut: Cutout): Box {
  const fingers = f.floor(1.02, 0);
  const w = f.across * (shape === 'tall' ? 0.262 : 0.15);
  const h = (w * cut.height) / cut.width;
  const [hx = 0.03, hy = 0.857] = cut.hand ?? [];
  return { x: fingers.x - w * hx, y: fingers.y - h * hy, w, h };
}

/** The kolam gives way to people on the landing, and to a low sky with a god in it. */
export function withRoom(given: RiverFrame, f: Framing): RiverFrame {
  const crowded = peopleOn(given.art) || (f.short && given.art.some((a) => a.place === 'sky'));
  return crowded ? { ...given, kolam: null } : given;
}

/** From the middle outwards, so one lamp stands in the middle and seven make a row. */
const ROW = [0.5, 0.35, 0.65, 0.2, 0.8, 0.06, 0.94] as const;
/** How many lamps a still picture has places for. */
export const PLACES = ROW.length;

export interface PlacedLamp extends RiverLamp {
  readonly at: { x: number; y: number; near: number; size: number };
  readonly alpha: number;
  /** Set down on the landing, in front of everyone. */
  readonly stone?: boolean;
}

/** Every lamp of this moment, the farthest first, none of them behind someone's head. */
export function lampsOf(frame: RiverFrame, f: Framing): PlacedLamp[] {
  const { view, shape } = frame;
  const people = peopleOn(frame.art);
  const cut = people && ART.cutouts[people.file];
  const crowd = people && cut ? peopleBox(frame, f, people, cut) : null;
  const lamps: PlacedLamp[] = [];
  const add = (lamp: RiverLamp, side: number) => {
    const at = lampAt(f, shape, lamp.ahead, side);
    let alpha = clamp((22 - lamp.ahead) / 4) * clamp((lamp.ahead + 1.5) / 0.6);
    if (crowd) {
      // A flame between two faces reads as a flame on a head.
      const away = Math.max(crowd.x - at.x, at.x - crowd.x - crowd.w, crowd.y - at.y);
      alpha *= clamp((away - at.size * 0.5) / (at.size * 0.6 + 4));
    }
    if (alpha > 0 && at.y < view.y + view.h + at.size) lamps.push({ ...lamp, at, alpha });
  };
  const clearOf = (at: { x: number; size: number }) =>
    at.x - at.size * 0.5 - view.x - frame.covered;
  for (const lamp of frame.lamps) add(lamp, ((lamp.seed * 37) % 11) / 5.5 - 1);
  // A lamp is let go where the hand can be seen, not behind the controls.
  let start = -0.4;
  while (start < 6 && clearOf(lampAt(f, shape, start)) < 0) start += 0.2;
  frame.floated.forEach((l, i) => {
    const mine = { tone: 'good' as const, seed: 900 + i };
    if (l.place === undefined) return add({ ...mine, ahead: start + l.age * 0.55 }, l.side);
    const share = ROW[l.place % PLACES]!;
    if (crowd) {
      // On the edge of the stone, in front of everyone's feet.
      const size = f.across * f.lamp * (shape === 'tall' ? 0.8 : 0.9);
      const spread = Math.min(crowd.w * 1.1, view.w - frame.covered - size * 1.2);
      const x = crowd.x + crowd.w / 2 + (share - 0.5) * spread;
      const y = Math.min(crowd.y + crowd.h + size * 0.2, view.y + view.h - size * 0.3);
      lamps.push({
        ...mine,
        ahead: -1,
        at: { x, y, near: 1, size },
        alpha: clamp(l.age * 3),
        stone: true,
      });
      return;
    }
    // In a row along the edge of the stone, on both sides of the woman if she is there.
    const near = 0.78;
    const size = f.across * f.lamp * near;
    const from = view.x + frame.covered + size * 0.6;
    const to = view.x + view.w - size * 0.6;
    const her = ART.cutouts['kolam-woman'];
    const body = frame.kolam && her ? womanBox(f, shape, her) : null;
    const left = body ? Math.max(from, body.x + body.w * 0.3 - size * 0.5) : to;
    const right = body ? Math.max(left, body.x + body.w + size * 0.5) : to;
    const along = share * (left - from + Math.max(0, to - right));
    const x = from + along + (along > left - from ? right - left : 0);
    // In a low view of the sky the stone is out of sight, and they float at the bottom instead.
    const y = Math.min(f.at(0, f.landing).y - size * 0.3, view.y + view.h - size * 0.3);
    const at = { x, y, near, size };
    lamps.push({ ...mine, ahead: -0.5, at, alpha: clamp(l.age * 3) });
  });
  return lamps.sort((a, b) => b.ahead - a.ahead);
}
