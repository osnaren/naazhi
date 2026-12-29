import { describe, expect, it } from 'vitest';
import { dayMoment, type DayWindow } from '../day-moment';

const at = (time: string) => new Date(`2027-01-01T${time}:00+05:30`);
const good: DayWindow = { id: 'nalla', tone: 'good', start: at('09:15'), end: at('10:15') };
const rahu: DayWindow = { id: 'rahu', tone: 'quiet', start: at('10:46'), end: at('12:12') };

describe('dayMoment', () => {
  it('counts down to the next window when nothing is open', () => {
    const m = dayMoment([rahu, good], +at('09:00'));
    expect(m).toMatchObject({ tone: 'plain', current: null, next: good, remaining: 15 * 60_000 });
  });

  it('includes the first minute and excludes the last', () => {
    expect(dayMoment([good, rahu], +at('10:46')).current).toBe(rahu);
    expect(dayMoment([good, rahu], +at('12:12')).current).toBeNull();
  });

  it('lets the quiet window win an overlap', () => {
    const overlap = { ...good, start: at('11:00'), end: at('12:00') };
    const m = dayMoment([overlap, rahu], +at('11:29'));
    expect(m.tone).toBe('quiet');
    expect(m.progress).toBeCloseTo(0.5, 5);
    expect(m.remaining).toBe(43 * 60_000);
  });

  it('has nothing left to count after the last window', () => {
    expect(dayMoment([good, rahu], +at('20:00'))).toMatchObject({ next: null, remaining: null });
  });
});
