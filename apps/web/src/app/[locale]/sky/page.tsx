import { LessonDoor } from '@/features/learn/lesson-door';
import { NAKSHATRAS, RASIS } from '@naazhi/content';
import type { NakshatraId, RasiId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/shared/page-header';
import { LiveSky } from '@/features/sky/live-sky';
import { grahaCards } from '@/lib/content/graha-cards';
import { Link } from '@/i18n/navigation';
import { breadcrumbs, JsonLd } from '@/lib/seo/json-ld';
import { buildMetadata } from '@/lib/seo/metadata';

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'skyPage' });
  return buildMetadata({
    locale,
    path: '/sky',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** Where the sky goes on, each with the graha that stands at its door. */
const DOORS = [
  ['/journey', 'journey', 'guru'],
  ['/grahas', 'grahas', 'suriyan'],
  ['/rasis', 'rasis', 'sevvai'],
  ['/nakshatras', 'nakshatras', 'chandran'],
] as const;

export default async function SkyPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'skyPage' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const rasiNames = Object.fromEntries(RASIS.map((r) => [r.id, pick(r.name, locale)])) as Record<
    RasiId,
    string
  >;
  const starNames = Object.fromEntries(
    NAKSHATRAS.map((n) => [n.id, pick(n.name, locale)]),
  ) as Record<NakshatraId, string>;

  return (
    <>
      <JsonLd
        data={breadcrumbs(locale, [
          { name: nav('home'), path: '/' },
          { name: nav('sky'), path: '/sky' },
        ])}
      />
      <PageHeader title={t('title')} lead={t('lead')} locale={locale} />
      <Container size="wide">
        <LiveSky
          locale={locale}
          grahas={grahaCards(locale)}
          rasiNames={rasiNames}
          starNames={starNames}
          doors={
            <ul className="tb-ledger lg:grid lg:grid-cols-2 lg:gap-x-16">
              {DOORS.map(([href, key, picture]) => (
                <li key={href}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static portrait */}
                  <img src={`/portraits/${picture}.webp`} alt="" width={46} height={46} />
                  <Link href={href} className="col-span-2">
                    <b>{nav(key)}</b>
                    <small>{t(`doors.${key}`)}</small>
                  </Link>
                </li>
              ))}
            </ul>
          }
        />
      </Container>
      <LessonDoor slug="nine-grahas" locale={locale} />
    </>
  );
}
