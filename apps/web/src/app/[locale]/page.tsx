import { getGraha } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { analyzeName } from '@naazhi/numerology';
import { buttonClasses, Container } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LessonList } from '@/components/shared/lesson-list';
import { SectionHead } from '@/components/shared/section-head';
import { SITE } from '@/config/site';
import { Closing } from '@/features/home/closing';
import { GrahaIndex } from '@/features/home/graha-index';
import { Hero } from '@/features/home/hero';
import { NameDemo } from '@/features/home/name-demo';
import { Link } from '@/i18n/navigation';
import { grahaCards } from '@/lib/content/graha-cards';
import { JsonLd, organization } from '@/lib/seo/json-ld';
import { localizedUrl } from '@/lib/seo/metadata';

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  const learn = await getTranslations({ locale, namespace: 'learn' });
  const grahas = grahaCards(locale);
  const example = analyzeName(t('numbers.example'));
  const exampleGraha = example.graha ? pick(getGraha(example.graha).name, locale) : '';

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
      <Hero grahas={grahas} />

      <section className="py-24 sm:py-32">
        <Container size="wide" className="space-y-14">
          <SectionHead
            index="01"
            eyebrow={t('grahas.eyebrow')}
            title={t('grahas.title')}
            aside={t('grahas.body')}
          />
          <GrahaIndex grahas={grahas} shadowLabel={t('shadow')} readMore={t('grahas.cta')} />
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container size="wide" className="space-y-14">
          <SectionHead
            index="02"
            eyebrow={t('numbers.eyebrow')}
            title={t('numbers.title')}
            aside={
              <div className="space-y-6">
                <p>{t('numbers.body')}</p>
                <Link href="/numerology" className={buttonClasses()}>
                  {t('numbers.cta')} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            }
          />
          <NameDemo name={t('numbers.example')} grahaName={exampleGraha} />
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container size="wide" className="space-y-14">
          <SectionHead
            index="03"
            eyebrow={learn('eyebrow')}
            title={learn('title')}
            aside={
              <div className="space-y-6">
                <p>{learn('lead')}</p>
                <Link href="/learn" className={buttonClasses({ variant: 'outline' })}>
                  {learn('all')} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            }
          />
          <LessonList locale={locale} />
        </Container>
      </section>

      <Closing locale={locale} />
    </>
  );
}
