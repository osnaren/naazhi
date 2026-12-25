import { LESSONS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Card, Container } from '@naazhi/ui';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CosmosShot } from '@/components/cosmos/cosmos-shot';
import { PageHeader } from '@/components/shared/page-header';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'learn' });
  return buildMetadata({ locale, path: '/learn', title: t('title'), description: t('lead') });
}

export default async function LearnPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'learn' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <CosmosShot shot="wide" />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('learn'), path: '/learn' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container>
        <Reveal stagger as="ol" className="space-y-4">
          {LESSONS.map((lesson) => (
            <li key={lesson.slug}>
              <Link href={`/learn/${lesson.slug}`} className="group block rounded-3xl">
                <Card interactive className="flex items-center gap-6 sm:gap-10">
                  <span className="font-display text-5xl font-light text-gold/70 tabular-nums">
                    {String(lesson.order).padStart(2, '0')}
                  </span>
                  <span className="flex-1 space-y-2">
                    <span className="block font-display text-2xl text-ink sm:text-3xl">
                      {pick(lesson.title, locale)}
                    </span>
                    <span className="block text-sm leading-relaxed text-ink-soft">
                      {pick(lesson.description, locale)}
                    </span>
                    <span className="block text-xs tracking-[0.16em] text-muted uppercase">
                      {t('minutes', { n: lesson.minutes })}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="hidden size-6 text-gold transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 sm:block"
                    aria-hidden
                  />
                </Card>
              </Link>
            </li>
          ))}
        </Reveal>
      </Container>
    </>
  );
}
