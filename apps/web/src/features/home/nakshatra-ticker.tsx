'use client';

import { NAKSHATRAS, getGraha, getRasi } from '@naazhi/content';
import { pick } from '@naazhi/i18n';
import { useCosmos } from '@naazhi/three';
import { useLocale } from 'next-intl';

/** Names the nakshatra currently lit on the zodiac ring as the chapter scrolls. */
export function NakshatraTicker() {
  const locale = useLocale();
  const index = useCosmos((s) => s.nakshatra);
  const star = NAKSHATRAS[index ?? 0]!;
  const lord = getGraha(star.lord);
  return (
    <div className="flex items-center gap-5 rounded-2xl border border-line p-4" aria-live="polite">
      <span className="font-display text-5xl text-gold tabular-nums">
        {String(star.index + 1).padStart(2, '0')}
      </span>
      <span className="space-y-1">
        <span className="block font-display text-2xl text-ink">{pick(star.name, locale)}</span>
        <span className="block text-sm text-muted">
          {star.rasis.map((r) => pick(getRasi(r).name, locale)).join(' · ')} ·{' '}
          <span className="glyph">{lord.glyph}</span> {pick(lord.name, locale)}
        </span>
      </span>
    </div>
  );
}
