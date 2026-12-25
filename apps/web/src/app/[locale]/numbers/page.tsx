import { getGraha, NUMBERS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Reveal } from '@naazhi/motion';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'numbers' });
  return buildMetadata({ locale, path: '/numbers', title: t('title'), description: t('lead') });
}

export default async function NumbersPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'numbers' });
  const nav = await getTranslations({ locale, namespace: 'nav' });

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('numbers'), path: '/numbers' },
        ])}
      />
      <PageHeader eyebrow={t('eyebrow')} title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-24">
        <Reveal stagger as="ol" className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {NUMBERS.map((n) => {
            const graha = getGraha(n.graha);
            return (
              <li
                key={n.n}
                className="border-b border-line sm:odd:border-r lg:border-r lg:odd:border-r lg:[&:nth-child(3n)]:border-r-0"
              >
                <Link href={`/numbers/${n.n}`} className="group flex h-full gap-6 p-6 sm:p-8">
                  <span className="font-display text-[6.5rem] leading-[0.8] text-ink/80 tabular-nums transition-colors duration-500 group-hover:text-gold-bright">
                    {n.n}
                  </span>
                  <span className="space-y-3 pt-1">
                    <span className="block font-display text-2xl leading-tight text-ink lang-ta:text-xl">
                      {pick(n.title, locale)}
                    </span>
                    <span className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element -- static portrait */}
                      <img
                        src={`/portraits/${graha.id}.webp`}
                        alt=""
                        loading="lazy"
                        className="size-7 object-contain"
                      />
                      <span className="font-mono text-[0.68rem] tracking-[0.18em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case">
                        {pick(graha.name, locale)}
                      </span>
                    </span>
                    <span className="block text-sm leading-relaxed text-ink-soft">
                      {pick(n.summary, locale)}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </Reveal>
      </Container>
    </>
  );
}
