import type { Locale } from '@naazhi/i18n';
import { buttonClasses, Container, Heading } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { DrawKolam } from '@/components/shared/draw-kolam';
import { Link } from '@/i18n/navigation';

export async function Closing({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home.closing' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  return (
    <section data-shot="zodiac" className="relative py-32">
      <Container size="prose" className="flex flex-col items-center space-y-8 text-center">
        <DrawKolam className="size-28" />
        <Heading size="xl">{t('title')}</Heading>
        <p className="text-lg leading-relaxed text-pretty text-ink-soft sm:text-xl">
          {brand('meaning')}
        </p>
        <Link href="/roadmap" className={buttonClasses({ variant: 'outline' })}>
          {t('cta')}
        </Link>
      </Container>
    </section>
  );
}
