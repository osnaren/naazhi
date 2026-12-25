import { type Locale } from '@naazhi/i18n';
import { buttonClasses } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SITE } from '@/config/site';
import { Chapter } from '@/features/home/chapter';
import { Closing } from '@/features/home/closing';
import { GrahaChips } from '@/features/home/graha-chips';
import { Hero } from '@/features/home/hero';
import { NakshatraTicker } from '@/features/home/nakshatra-ticker';
import { NameDemo } from '@/features/home/name-demo';
import { Pillars } from '@/features/home/pillars';
import { ScrollShots } from '@/features/home/scroll-shots';
import { ToolsGrid } from '@/features/home/tools-grid';
import { Link } from '@/i18n/navigation';
import { JsonLd, organization } from '@/lib/seo/json-ld';
import { localizedUrl } from '@/lib/seo/metadata';

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const brand = await getTranslations({ locale, namespace: 'brand' });

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: brand('name'),
          alternateName: locale === 'ta' ? SITE.name : SITE.nameTa,
          url: localizedUrl(locale, '/'),
          inLanguage: locale === 'ta' ? 'ta-IN' : 'en-IN',
          description: t('lead'),
          publisher: organization,
        }}
      />
      <ScrollShots />
      <Hero />

      <Chapter shot="grahas" eyebrow={t('grahas.eyebrow')} title={t('grahas.title')}>
        <p className="text-lg leading-relaxed text-ink-soft">{t('grahas.body')}</p>
        <GrahaChips />
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{t('grahas.hint')}</p>
        <Link href="/grahas" className={buttonClasses({ variant: 'outline' })}>
          {t('grahas.cta')} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Chapter>

      <Chapter
        shot="zodiac"
        align="right"
        eyebrow={t('zodiac.eyebrow')}
        title={t('zodiac.title')}
        scrubNakshatra
      >
        <p className="text-lg leading-relaxed text-ink-soft">{t('zodiac.body')}</p>
        <NakshatraTicker />
        <Link href="/learn/rasi-and-nakshatra" className={buttonClasses({ variant: 'outline' })}>
          {t('zodiac.cta')} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Chapter>

      <Chapter shot="close" eyebrow={t('numbers.eyebrow')} title={t('numbers.title')}>
        <p className="text-lg leading-relaxed text-ink-soft">{t('numbers.body')}</p>
        <NameDemo name={t('numbers.example')} />
        <Link href="/numerology" className={buttonClasses()}>
          {t('numbers.cta')} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </Chapter>

      <Pillars locale={locale} />
      <ToolsGrid locale={locale} />
      <Closing locale={locale} />
    </>
  );
}
