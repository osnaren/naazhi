'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface Search<T> {
  readonly key: string;
  readonly found: readonly T[];
  /** Nothing more will turn up. */
  readonly over: boolean;
  readonly looking: boolean;
}

/**
 * Looks through many days a few at a time, so the page never freezes while the sky is worked out.
 * Answers show up as they are found; it rests after `page` of them until `more` is called.
 */
export function useDaySearch<T, D = string>(
  key: string,
  days: () => Iterator<D>,
  test: (day: D) => T | null,
  page = 6,
) {
  const [state, setState] = useState<Search<T>>({ key: '', found: [], over: false, looking: true });
  const resume = useRef<() => void>(() => {});
  const latest = useRef({ days, test });
  useEffect(() => {
    latest.current = { days, test };
  });

  useEffect(() => {
    if (!key) return;
    const iterator = latest.current.days();
    let found: T[] = [];
    let want = page;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const until = performance.now() + 14;
      let over = false;
      while (performance.now() < until && found.length < want) {
        const next = iterator.next();
        if (next.done) {
          over = true;
          break;
        }
        const hit = latest.current.test(next.value);
        if (hit) found = [...found, hit];
      }
      const looking = !over && found.length < want;
      setState({ key, found, over, looking });
      if (looking) timer = setTimeout(step);
    };
    resume.current = () => {
      want += page;
      step();
    };
    timer = setTimeout(step);
    return () => clearTimeout(timer);
  }, [key, page]);

  const more = useCallback(() => resume.current(), []);
  const mine = state.key === key;
  return {
    found: mine ? state.found : [],
    looking: !mine || state.looking,
    over: mine && state.over,
    more,
  };
}
