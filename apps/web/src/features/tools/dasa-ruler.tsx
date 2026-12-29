import { VIMSHOTTARI_DASA } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { AdhishthanaRule, GRAHA_WORLDS } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import type { CSSProperties } from 'react';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';

/** The 120 years of the dasa cycle, each graha as wide as its share. */
export async function DasaRuler({
  locale,
  grahas,
}: {
  locale: Locale;
  grahas: readonly GrahaCard[];
}) {
  const t = await getTranslations({ locale, namespace: 'calendarPage' });
  const grahaById = new Map(grahas.map((g) => [g.id, g]));
  return (
    <section className="space-y-8">
      <AdhishthanaRule label={t('dasaEyebrow')} />
      <p className="max-w-2xl text-lg text-ink-soft">{t('dasaBody')}</p>
      <ol className="nz-rod">
        {VIMSHOTTARI_DASA.map((step) => (
          <li
            key={step.graha}
            style={
              { '--years': step.years, '--graha': GRAHA_WORLDS[step.graha].accent } as CSSProperties
            }
          >
            <Link href={`/grahas/${step.graha}`}>
              <i aria-hidden />
              {/* eslint-disable-next-line @next/next/no-img-element -- static portrait */}
              <img src={`/portraits/${step.graha}.webp`} alt="" loading="lazy" />
              <span>
                <b>{grahaById.get(step.graha)?.name ?? step.graha}</b>
                <small>{t('yearsUnit', { n: step.years })}</small>
                <span>{pick(step.theme, locale)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
