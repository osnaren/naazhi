import { getGraha, NUMBERS } from '@naazhi/content';
import { pick, type Locale } from '@naazhi/i18n';
import { Container, DateKolam } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import '@/features/atlas/atlas.css';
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
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide" className="pb-24">
        <ol className="nine">
          {NUMBERS.map((n) => (
            <li key={n.n}>
              <Link href={`/numbers/${n.n}`}>
                <span>
                  <DateKolam date={`number-${n.n}`} className="nine-kolam" />
                  <i>{n.n}</i>
                </span>
                <b>{pick(n.title, locale)}</b>
                <small>{pick(getGraha(n.graha).name, locale)}</small>
              </Link>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
