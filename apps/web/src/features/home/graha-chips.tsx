'use client';

import { GRAHAS } from '@naazhi/content';
import { pick } from '@naazhi/i18n';
import { useCosmos } from '@naazhi/three';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

/** Nine chips; resting on one lights its graha in the sky, tapping opens its page. */
export function GrahaChips() {
  const locale = useLocale();
  const setHovered = useCosmos((s) => s.setHovered);
  const feedback = useFeedback();
  return (
    <ul className="flex flex-wrap gap-2">
      {GRAHAS.map((g) => (
        <li key={g.id}>
          <Link
            href={`/grahas/${g.id}`}
            onPointerEnter={() => {
              setHovered(g.id);
              feedback.play('hover');
            }}
            onPointerLeave={() => setHovered(null)}
            onFocus={() => setHovered(g.id)}
            onBlur={() => setHovered(null)}
            onClick={() => feedback.play('tap')}
            className="group inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-sm text-ink-soft transition-colors duration-300 hover:border-gold hover:text-ink"
          >
            <span
              className="glyph transition-transform duration-500 group-hover:scale-125"
              style={{ color: g.visual.glow }}
            >
              {g.glyph}
            </span>
            {pick(g.name, locale)}
          </Link>
        </li>
      ))}
    </ul>
  );
}
