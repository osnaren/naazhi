export interface InstantWindow {
  readonly start: Date;
  readonly end: Date;
}

export interface TimingConstraints {
  readonly within: InstantWindow;
  /** Each group is a requirement. Any interval in that group may satisfy it. */
  readonly requireAny?: readonly (readonly InstantWindow[])[];
  readonly exclude?: readonly InstantWindow[];
  readonly minDurationMs?: number;
}

/** Applies explicit caller-selected rules to half-open intervals using elapsed time. */
export function eligibleWindows({
  within,
  requireAny = [],
  exclude = [],
  minDurationMs = 0,
}: TimingConstraints): readonly InstantWindow[] {
  const windows = [within, ...requireAny.flat(), ...exclude];
  if (
    !Number.isFinite(minDurationMs) ||
    minDurationMs < 0 ||
    windows.some((w) => !(Number.isFinite(+w.start) && Number.isFinite(+w.end) && w.end > w.start))
  ) {
    throw new RangeError('Invalid timing interval');
  }
  const points = Array.from(new Set(windows.flatMap((w) => [+w.start, +w.end])))
    .filter((point) => point >= +within.start && point <= +within.end)
    .sort((a, b) => a - b);

  const segments: { start: number; end: number }[] = [];
  const includes = (w: InstantWindow, ms: number) => +w.start <= ms && ms < +w.end;
  for (let i = 0; i + 1 < points.length; i++) {
    const start = points[i]!;
    const end = points[i + 1]!;
    if (
      !requireAny.every((group) => group.some((w) => includes(w, start))) ||
      exclude.some((w) => includes(w, start))
    )
      continue;
    const last = segments.at(-1);
    if (last?.end === start) last.end = end;
    else segments.push({ start, end });
  }
  return segments
    .filter((w) => w.end - w.start >= minDurationMs)
    .map((w) => ({ start: new Date(w.start), end: new Date(w.end) }));
}
