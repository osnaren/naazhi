import { LESSONS } from '@naazhi/content';
import type { Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LessonPlate } from '@/components/illustrations/ink/lesson-plates';
import { PageHeader } from '@/components/shared/page-header';
import { LessonLeaves } from '@/features/learn/lesson-leaves';
import '@/features/learn/lesson.css';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'learn' });
  return buildMetadata({ locale, path: '/learn', title: t('title'), description: t('lead') });
}

/** Focused Palm-Leaf Academy: 12 lessons, Glossary, Sources, Privacy & Sky doorway (no equal-tile grid). */
export default async function LearnPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'learn' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const dl = await getTranslations({ locale, namespace: 'daylightLab' });
  const sky = await getTranslations({ locale, namespace: 'skyPage' });
  const src = await getTranslations({ locale, namespace: 'sourcesPage' });
  const priv = await getTranslations({ locale, namespace: 'privacyPage' });

  const referenceLinks = [
    { href: '/glossary', title: nav('glossary'), body: t('words') },
    { href: '/sky', title: nav('sky'), body: sky('lead') },
    { href: '/dasa', title: nav('dasa'), body: t('tryIt') },
    { href: '/sources', title: nav('sources'), body: src('lead') },
    { href: '/privacy', title: nav('privacy'), body: priv('lead') },
  ] as const;

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('learn'), path: '/learn' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="grid gap-14 pb-20 lg:grid-cols-12">
        <section className="lg:col-span-7" aria-label={t('lessons')}>
          <LessonLeaves
            locale={locale}
            lessons={LESSONS.map(({ slug, order, minutes, title, description }) => ({
              slug,
              order,
              minutes,
              title,
              description,
              plate: <LessonPlate slug={slug} />,
            }))}
          />
        </section>
        <aside className="space-y-8 lg:col-span-5">
          <div className="nz-panel space-y-3 p-6">
            <h2 className="font-display text-2xl text-ink">{dl('title')}</h2>
            <p className="text-ink-soft">{dl('lead')}</p>
            <Link
              href="/learn/five-limbs-of-panchangam"
              className="inline-flex min-h-11 items-center font-semibold text-gold-bright underline underline-offset-4"
            >
              {t('tryIt')}
            </Link>
          </div>
          <div className="space-y-4">
            <AdhishthanaRule label={t('look')} />
            <ul className="divide-y divide-line">
              {referenceLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="group block py-4">
                    <strong className="block text-lg font-bold text-ink underline-offset-4 group-hover:underline">
                      {item.title}
                    </strong>
                    <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
                      {item.body}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </Container>
    </>
  );
}
