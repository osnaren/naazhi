import { RASIS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { DasaRuler } from '@/features/tools/dasa-ruler';
import { LagnamBoard } from '@/features/tools/lagnam-board';
import { grahaCards } from '@/lib/content/graha-cards';
import { HANDS_ON } from './hands-on-slugs';
import { Divisions, GrahaCourt, LimbsToday, OldTime, TenMatches } from './try-it';

/** The thing to touch in a lesson, where it has one. */
export function HandsOn({ slug, locale }: { slug: string; locale: Locale }) {
  const kind = HANDS_ON[slug];
  if (!kind) return null;
  return (
    <aside className="try-it">
      {kind === 'court' && <GrahaCourt locale={locale} />}
      {kind === 'cuts' && <Divisions />}
      {kind === 'time' && <OldTime locale={locale} />}
      {kind === 'ten' && <TenMatches locale={locale} />}
      {kind === 'limbs' && <LimbsToday locale={locale} />}
      {kind === 'dasa' && <DasaRuler locale={locale} grahas={grahaCards(locale)} />}
      {kind === 'houses' && (
        <LagnamBoard
          locale={locale}
          rasis={RASIS.map((r) => ({
            id: r.id,
            name: pick(r.name, locale),
            alt: locale === 'ta' ? r.name.en : r.name.ta,
          }))}
        />
      )}
    </aside>
  );
}
