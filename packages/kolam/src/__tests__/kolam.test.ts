import { describe, expect, it } from 'vitest';
import { drawingAt, kolamForDate, makeKolam, pointOn, strandPath } from '..';

const year = Array.from({ length: 365 }, (_, i) =>
  new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10),
);

describe('makeKolam', () => {
  it('sets the dots of a 1-3-5-3-1 diamond', () => {
    expect(makeKolam({ shape: 'diamond', rings: 2, seed: 4 }).dots).toHaveLength(13);
  });

  it('closes every line', () => {
    for (const date of year)
      for (const { points } of kolamForDate(date).strands) {
        expect(points[0]).toEqual(points.at(-1));
      }
  });

  it('goes round every dot on all four sides', () => {
    for (const shape of ['diamond', 'square', 'flower'] as const) {
      const k = makeKolam({ shape, rings: 3, seed: 11 });
      const points = k.strands.flatMap((s) => s.points);
      for (const d of k.dots)
        for (const [x, y] of [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ] as const)
          expect(points.some((p) => Math.hypot(p.x - d.x - x / 2, p.y - d.y - y / 2) < 0.05)).toBe(
            true,
          );
    }
  });

  it('is symmetric left to right', () => {
    const k = makeKolam({ shape: 'square', rings: 2, seed: 7 });
    const points = k.strands.flatMap((s) => s.points);
    for (const p of points)
      expect(points.some((q) => Math.hypot(q.x + p.x, q.y - p.y) < 0.12)).toBe(true);
  });

  it('refuses sizes nobody draws', () => {
    expect(() => makeKolam({ shape: 'square', rings: 0, seed: 1 })).toThrow(RangeError);
  });
});

describe('kolamForDate', () => {
  it('gives the same kolam for the same date', () => {
    expect(kolamForDate('2027-01-15')).toEqual(kolamForDate('2027-01-15'));
  });

  it('changes from day to day', () => {
    const seen = new Set(year.map((d) => strandPath(kolamForDate(d).strands[0]!)));
    expect(seen.size).toBeGreaterThan(60);
    let same = 0;
    for (let i = 1; i < year.length; i++)
      if (
        strandPath(kolamForDate(year[i]!).strands[0]!) ===
        strandPath(kolamForDate(year[i - 1]!).strands[0]!)
      )
        same++;
    expect(same).toBeLessThan(12);
  });

  it('draws most days without lifting the hand often', () => {
    const lines = year.map((d) => kolamForDate(d).strands.length);
    expect(lines.filter((n) => n <= 4).length / lines.length).toBeGreaterThan(0.8);
  });
});

describe('drawingAt', () => {
  const k = kolamForDate('2027-01-01');
  it('starts empty, sets dots first and ends whole', () => {
    expect(drawingAt(k, 0)).toMatchObject({ dots: 0, done: false });
    expect(drawingAt(k, 0.1).strands.every((s) => s === 0)).toBe(true);
    const end = drawingAt(k, 1);
    expect(end.done).toBe(true);
    expect(end.strands.every((s) => s === 1)).toBe(true);
  });

  it('keeps the hand on the line', () => {
    const s = k.strands[0]!;
    expect(pointOn(s, 0)).toEqual(s.points[0]);
    const end = pointOn(s, 1);
    expect(Math.hypot(end.x - s.points[0]!.x, end.y - s.points[0]!.y)).toBeLessThan(0.01);
  });
});
