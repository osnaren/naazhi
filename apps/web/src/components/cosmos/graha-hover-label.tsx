'use client';

import { getGraha } from '@naazhi/content';
import { pick } from '@naazhi/i18n';
import { useCosmos } from '@naazhi/three';
import { useLocale } from 'next-intl';

/** A small floating name tag that follows the pointer while it rests on a graha. */
export function GrahaHoverLabel() {
  const locale = useLocale();
  const hovered = useCosmos((s) => s.hovered);
  const pointer = useCosmos((s) => s.pointer);
  if (!hovered) return null;
  const graha = getGraha(hovered);
  return (
    <div
      className="glass pointer-events-none fixed z-50 rounded-full px-4 py-1.5 text-sm text-ink shadow-lg"
      style={{ left: pointer.x + 16, top: pointer.y + 16 }}
    >
      <span className="glyph mr-2 text-gold">{graha.glyph}</span>
      {pick(graha.name, locale)}
      {locale === 'en' && <span className="ml-2 text-muted">{graha.transliteration}</span>}
    </div>
  );
}
