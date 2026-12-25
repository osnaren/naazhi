import { LOCALES, MESSAGES, type Locale } from '@naazhi/i18n';
import { ogCard, OG_SIZE } from '@/lib/og/card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Naazhi, Tamil astrology beautifully explained';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const m = MESSAGES[locale] ?? MESSAGES.en;
  return ogCard({
    locale,
    eyebrow: m.brand.tagline,
    title: m.home.title,
    orb: { base: '#e07a1f', glow: '#ffd27a' },
  });
}
