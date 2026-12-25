import { getGraha, getNumber } from '@naazhi/content';
import { isRootNumber, ROOT_NUMBERS } from '@naazhi/core';
import { LOCALES, pick, type Locale } from '@naazhi/i18n';
import { ogCard, OG_SIZE } from '@/lib/og/card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Naazhi number';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => ROOT_NUMBERS.map((n) => ({ locale, n: String(n) })));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: Locale; n: string }>;
}) {
  const { locale, n } = await params;
  const value = Number(n);
  const safe = isRootNumber(value) ? value : 1;
  const content = getNumber(safe);
  const graha = getGraha(content.graha);
  return ogCard({
    locale,
    eyebrow: `${locale === 'ta' ? 'எண்' : 'Number'} ${safe} · ${pick(graha.name, locale)}`,
    title: pick(content.title, locale),
    subtitle: pick(content.summary, locale),
    mark: String(safe),
    accent: graha.visual.glow,
  });
}
