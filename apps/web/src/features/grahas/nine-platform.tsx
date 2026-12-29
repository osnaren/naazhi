import type { GrahaId } from '@naazhi/core';
import type { CSSProperties } from 'react';
import '@/features/atlas/atlas.css';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';

/**
 * Where each stands on a temple's Navagraha platform (Suryanar Kovil, Tiruvaiyaru): north is at the
 * back, the Sun is in the middle, and no two face each other.
 */
const PLACES: readonly GrahaId[] = [
  'rahu',
  'sukran',
  'kethu',
  'guru',
  'suriyan',
  'chandran',
  'sani',
  'budhan',
  'sevvai',
];

/** A stone platform seen from the front. The Sun lights it, so every shadow falls away from the Sun. */
export function NinePlatform({ grahas, note }: { grahas: readonly GrahaCard[]; note: string }) {
  const byId = new Map(grahas.map((g) => [g.id, g]));
  return (
    <div>
      <div className="navam">
        <div className="navam-floor">
          {PLACES.map((id, i) => {
            const g = byId.get(id)!;
            const shadow = {
              '--sx': `${((i % 3) - 1) * 34}%`,
              '--sy': `${(Math.floor(i / 3) - 1) * 34}%`,
            };
            return (
              <Link key={id} href={`/grahas/${id}`} style={shadow as CSSProperties}>
                <span className="navam-up">
                  {/* eslint-disable-next-line @next/next/no-img-element -- static portrait */}
                  <img src={`/portraits/${id}.webp`} alt="" loading="lazy" />
                  <b>{g.name}</b>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
      <p className="mx-auto max-w-xl text-center text-ink-soft">{note}</p>
    </div>
  );
}
