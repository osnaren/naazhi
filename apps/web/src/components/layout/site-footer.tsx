import type { Locale } from '@naazhi/i18n';
import { oramForMonth } from '@naazhi/kolam';
import { Container, OramKolam } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

/**
 * Every room of the house by name, framed cleanly beneath a monthly Tamil Oram threshold kolam
 * (never placed behind navigation text).
 */
export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  const now = new Date();
  const variant = oramForMonth(now.getUTCMonth() + 1);
  const pages = [
    ['/today', nav('today')],
    ['/calendar', nav('calendar')],
    ['/calendar/star-dates', nav('starDates')],
    ['/dasa', nav('dasa')],
    ['/jathagam', nav('jathagam')],
    ['/porutham', nav('porutham')],
    ['/muhurtham', nav('muhurtham')],
    ['/naming', nav('naming')],
    ['/numerology', nav('numerology')],
    ['/lagnam', nav('lagnam')],
    ['/kolam', nav('kolam')],
    ['/sky', nav('sky')],
    ['/journey', nav('journey')],
    ['/grahas', nav('grahas')],
    ['/rasis', nav('rasis')],
    ['/nakshatras', nav('nakshatras')],
    ['/numbers', nav('numbers')],
    ['/learn', nav('learn')],
    ['/glossary', nav('glossary')],
    ['/sources', nav('sources')],
    ['/privacy', nav('privacy')],
    ['/roadmap', nav('roadmap')],
  ] as const;
  return (
    <footer className="nz-doorstep">
      <div className="nz-doorstep-frieze" aria-hidden>
        <OramKolam variant={variant} repeats={18} className="h-9 w-full max-w-6xl" />
      </div>
      <Container size="wide" className="relative grid gap-10 pt-8 pb-12 lg:grid-cols-12">
        <div className="max-w-md space-y-3 lg:col-span-5">
          <p className="font-display text-4xl">{brand('name')}</p>
          <p className="text-sm leading-relaxed opacity-90">{t('note')}</p>
          <p className="text-sm opacity-90">
            naazhi.now · {t('made')} · © {now.getFullYear()}
          </p>
        </div>
        <nav aria-label={t('explore')} className="lg:col-span-7">
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {pages.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex min-h-11 items-center text-base font-semibold underline-offset-4 hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
