'use client';

import { paperFor, type Ground } from '@naazhi/design';
import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from '@/i18n/navigation';
import { isPaper } from './site-chrome';

/** Which part of the house a page stands in. Anything not named hangs on the wall. */
const PLACES: Readonly<Record<string, Ground>> = {
  tools: 'floor',
  dasa: 'floor',
  jathagam: 'floor',
  porutham: 'floor',
  muhurtham: 'floor',
  naming: 'floor',
  lagnam: 'floor',
  kolam: 'floor',
  numerology: 'floor',
  numbers: 'floor',
  learn: 'leaf',
  glossary: 'leaf',
  sources: 'leaf',
  privacy: 'leaf',
  roadmap: 'leaf',
  sky: 'night',
  grahas: 'night',
  rasis: 'night',
  nakshatras: 'night',
  journey: 'night',
  portrait: 'night',
};

export const groundOf = (pathname: string): Ground =>
  PLACES[pathname.split('/')[1] ?? ''] ?? 'wall';

/**
 * Lays the ground under a page. Going from one ground to another tears the old one away, as a
 * sheet leaves the calendar; moving about on the same ground stays quiet.
 */
export function GroundLayer({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ground = groundOf(pathname);
  const paper = isPaper(pathname);
  const [last, setLast] = useState({ ground, paper });
  const [leaving, setLeaving] = useState<{ ground: Ground; key: number } | null>(null);
  if (last.ground !== ground || last.paper !== paper) {
    // The daily sheet brings its own movement, so it is never torn away from here.
    if (!last.paper && !paper) setLeaving({ ground: last.ground, key: (leaving?.key ?? 0) + 1 });
    setLast({ ground, paper });
  }
  useEffect(() => {
    const root = document.documentElement;
    if (root.style.getPropertyValue('--pad')) return;
    const weekday = new Date().getDay();
    const today = paperFor(weekday);
    root.style.setProperty('--pad', today.ground);
    root.style.setProperty('--pad-ink', today.ink);
    [1, 2, 3].forEach((n) => root.style.setProperty(`--pad-${n}`, paperFor(weekday + n).ground));
  }, []);
  return (
    <div className="nz-world" data-ground={paper ? undefined : ground}>
      {!paper && <div className="nz-ground" aria-hidden />}
      {children}
      {leaving && !paper && (
        <div
          key={leaving.key}
          className="nz-leaving"
          data-was={leaving.ground}
          aria-hidden
          onAnimationEnd={() => setLeaving(null)}
        />
      )}
    </div>
  );
}
