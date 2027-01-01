import { LOCALES, type Locale } from '@naazhi/i18n';
import { MESSAGES } from '@naazhi/i18n/messages';
import { ogCard, OG_SIZE } from '@/lib/og/card';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Naazhi, the Tamil daily calendar';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: Locale }> }) {
  await params;
  const m = MESSAGES.en;
  // Social cards are drawn by Satori, which cannot shape Tamil script (vowel signs land in
  // the wrong place), so every card uses the English text plus the Tamil brand mark.
  return ogCard({
    eyebrow: m.home.eyebrow,
    title: m.home.title,
    subtitle: m.home.lead,
  });
}
