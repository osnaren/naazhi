/** What a reader most needs to know about this minute of the day. Pure, so every surface agrees. */
export interface DayWindow {
  readonly id: string;
  /** `quiet` windows ask for a pause (Rahu Kalam); `good` windows invite a start. */
  readonly tone: 'quiet' | 'good';
  readonly start: Date;
  readonly end: Date;
}

export interface DayMoment {
  readonly tone: 'quiet' | 'good' | 'plain';
  /** The window open now. A quiet window wins when two overlap. */
  readonly current: DayWindow | null;
  /** The next window to open after this minute. */
  readonly next: DayWindow | null;
  /** Milliseconds until `current` ends, or until `next` starts when nothing is open. */
  readonly remaining: number | null;
  /** 0..1 through the current window. */
  readonly progress: number;
}

export function dayMoment(windows: readonly DayWindow[], now: number): DayMoment {
  const open = windows.filter((w) => +w.start <= now && now < +w.end);
  const current = open.find((w) => w.tone === 'quiet') ?? open[0] ?? null;
  const next =
    windows.filter((w) => +w.start > now).sort((a, b) => +a.start - +b.start)[0] ?? null;
  if (current) {
    const length = +current.end - +current.start;
    return {
      tone: current.tone,
      current,
      next,
      remaining: +current.end - now,
      progress: length > 0 ? (now - +current.start) / length : 1,
    };
  }
  return {
    tone: 'plain',
    current: null,
    next,
    remaining: next ? +next.start - now : null,
    progress: 0,
  };
}
