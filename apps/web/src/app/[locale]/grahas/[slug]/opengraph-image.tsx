import { findGraha, GRAHAS } from '@naazhi/content';
import { GRAHA_IDS } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { ogCard, OG_SIZE } from '@/lib/og/card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Naazhi graha';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => GRAHA_IDS.map((slug) => ({ locale, slug })));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  const graha = findGraha(slug) ?? GRAHAS[0]!;
  return ogCard({
    locale,
    eyebrow: locale === 'ta' ? 'நவகிரகம்' : `Navagraham · ${graha.transliteration}`,
    title: pick(graha.name, locale),
    subtitle: pick(graha.epithet, locale),
    orb: graha.visual,
    accent: graha.visual.glow,
  });
}
