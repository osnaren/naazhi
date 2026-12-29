// cspell:words Vakya Vararuci dhruva
import { lunarTableInput } from './vakya-arithmetic';

const CIRCLE = 360 * 3600;
const NAKSHATRA = CIRCLE / 27;
const TITHI = CIRCLE / 30;

function arc(value: number) {
  return ((value % CIRCLE) + CIRCLE) % CIRCLE;
}

/** A matching epoch and verified Vararuci table, with one entry per elapsed day, 1 to 248. */
export interface VararuciTable {
  readonly source: string;
  readonly epoch: 'vakya-karana-1600984';
  readonly arcMinutes: readonly number[];
}

/** Uncorrected reference longitude using the existing elapsed-day and dhruva arithmetic. */
export function vakyaReferenceMoon(civilDate: string, table: VararuciTable) {
  const values = table.arcMinutes;
  if (
    table.epoch !== 'vakya-karana-1600984' ||
    !table.source.trim() ||
    values.length !== 248 ||
    Array.from(values).some((value, index) => {
      const step = (value - (index > 0 ? values[index - 1]! : 0) + 21_600) % 21_600;
      return (
        !Number.isInteger(value) || value < 0 || value >= 21_600 || step < 10 * 60 || step > 16 * 60
      );
    })
  )
    throw new RangeError('Expected a sourced Vararuci longitude table with 248 valid entries');
  const input = lunarTableInput(civilDate);
  const correction = input.remainder === 0 ? 0 : values[input.remainder - 1]! * 60;
  return { ...input, longitudeArcseconds: arc(input.dhruva + correction), source: table.source };
}

/** Vakyakarana I.14b–17a, in vinadis. Use edition inputs, with east positive
 * from Ujjain. The equation term is the signed solar centre term only. */
export function vakyaSunriseOffset({
  daylightVinadis,
  eastYojanas,
  equationVinadis,
}: {
  daylightVinadis: number;
  eastYojanas: number;
  equationVinadis: number;
}) {
  if (
    ![daylightVinadis, eastYojanas, equationVinadis].every(Number.isFinite) ||
    daylightVinadis <= 0 ||
    daylightVinadis >= 3600 ||
    Math.abs(equationVinadis) > 21
  ) {
    throw new RangeError('Invalid sunrise reduction terms');
  }
  const offset = (1800 - daylightVinadis) / 2 - (eastYojanas * 60) / 55 + equationVinadis;
  if (Math.abs(offset) > 3600) throw new RangeError('Unsupported sunrise correction');
  return offset;
}

/** Vakyakarana I.12–16a. Local reduction takes the caller's signed sum of the three sunrise corrections. */
export function vakyaCorrectedMoon(
  civilDate: string,
  table: VararuciTable,
  localOffsetVinadis = 0,
) {
  const reference = vakyaReferenceMoon(civilDate, table);
  const { remainder, quotients } = reference;
  if (
    remainder === 0 ||
    !Number.isFinite(localOffsetVinadis) ||
    Math.abs(localOffsetVinadis) > 3600
  ) {
    throw new RangeError('Unsupported Vakya day or local sunrise correction');
  }
  const current = table.arcMinutes[remainder - 1]! * 60;
  const previous = remainder === 1 ? 0 : table.arcMinutes[remainder - 2]! * 60;
  const dailyMotionArcseconds = arc(current - previous);
  const correctionVinadis = quotients[2]! * 32 - quotients[1]! * 8;
  const meanMotionArcseconds = (13 * 60 + 11) * 60;
  const meanSunriseArcseconds = arc(
    reference.longitudeArcseconds +
      Math.round(((dailyMotionArcseconds - meanMotionArcseconds) * correctionVinadis) / 3600),
  );
  const localSunriseArcseconds = arc(
    meanSunriseArcseconds + Math.round((dailyMotionArcseconds * localOffsetVinadis) / 3600),
  );
  return {
    ...reference,
    correctionVinadis,
    dailyMotionArcseconds,
    meanSunriseArcseconds,
    localSunriseArcseconds,
  };
}

export interface VakyaPositionSample {
  readonly instant: Date;
  /** Corrected sidereal longitude in arcseconds in the source convention. */
  readonly sun: number;
  readonly moon: number;
}

export interface VakyaLunarAnchors {
  readonly edition: string;
  readonly source: string;
  readonly interpolation: 'linear-between-anchors';
  readonly start: VakyaPositionSample;
  readonly end: VakyaPositionSample;
}

function angularTimeline(
  start: Date,
  end: Date,
  angle: number,
  motion: number,
  arcPerLimb: number,
) {
  const count = Math.round(CIRCLE / arcPerLimb);
  let index = Math.floor(arc(angle) / arcPerLimb);
  let cursor = +start;
  const length = +end - +start;
  const spans: { index: number; start: Date; end: Date }[] = [];
  for (
    let crossing = arcPerLimb - (arc(angle) % arcPerLimb);
    crossing < motion;
    crossing += arcPerLimb
  ) {
    const boundary = +start + Math.round((length * crossing) / motion);
    if (boundary >= +end) break;
    if (boundary > cursor) spans.push({ index, start: new Date(cursor), end: new Date(boundary) });
    cursor = boundary;
    index = (index + 1) % count;
  }
  spans.push({ index, start: new Date(cursor), end });
  return spans;
}

/** Interpolates supplied corrected anchors. It does not choose an edition or derive its corrections. */
export function interpolateVakyaLunar(anchors: VakyaLunarAnchors) {
  const { start, end } = anchors;
  const coordinates = [start.sun, start.moon, end.sun, end.moon];
  const span = +end.instant - +start.instant;
  if (
    !anchors.edition.trim() ||
    !anchors.source.trim() ||
    anchors.interpolation !== 'linear-between-anchors' ||
    !(span > 0 && span <= 48 * 3_600_000) ||
    coordinates.some((value) => !Number.isFinite(value) || value < 0 || value >= CIRCLE)
  )
    throw new RangeError('Invalid Vakya longitude anchors');
  const moonMotion = arc(end.moon - start.moon);
  const sunMotion = arc(end.sun - start.sun);
  if (!(
    moonMotion > sunMotion &&
    sunMotion > 0 &&
    moonMotion < 40 * 3600 &&
    sunMotion < 3 * 3600
  )) {
    throw new RangeError('Unsupported motion between Vakya anchors');
  }
  const timeline = (angle: number, motion: number, size: number) =>
    angularTimeline(start.instant, end.instant, angle, motion, size);
  const elongation = start.moon - start.sun;
  const relativeMotion = moonMotion - sunMotion;
  return {
    edition: anchors.edition,
    source: anchors.source,
    interpolation: anchors.interpolation,
    thithi: timeline(elongation, relativeMotion, TITHI),
    nakshatram: timeline(start.moon, moonMotion, NAKSHATRA),
    yogam: timeline(start.moon + start.sun, moonMotion + sunMotion, NAKSHATRA),
    karanam: timeline(elongation, relativeMotion, TITHI / 2),
  };
}
