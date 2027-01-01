import type { Locale } from '@naazhi/i18n';
import { oramForMonth } from '@naazhi/kolam';
import { Container, OramKolam } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

/** Every room of the house by name, beyond this month's threshold kolam. */
const ROOMS = {
  days: [
    ['/', 'today'],
    ['/calendar', 'calendar'],
    ['/calendar/star-dates', 'starDates'],
    ['/muhurtham', 'muhurtham'],
  ],
  tools: [
    ['/jathagam', 'jathagam'],
    ['/dasa', 'dasa'],
    ['/porutham', 'porutham'],
    ['/naming', 'naming'],
    ['/numerology', 'numerology'],
    ['/lagnam', 'lagnam'],
    ['/kolam', 'kolam'],
  ],
  sky: [
    ['/sky', 'sky'],
    ['/journey', 'journey'],
    ['/grahas', 'grahas'],
    ['/rasis', 'rasis'],
    ['/nakshatras', 'nakshatras'],
  ],
  learn: [
    ['/learn', 'learn'],
    ['/numbers', 'numbers'],
    ['/glossary', 'glossary'],
  ],
} as const;
const ABOUT = [
  ['/privacy', 'privacy'],
  ['/sources', 'sources'],
  ['/roadmap', 'roadmap'],
] as const;

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  const now = new Date();
  const groups = Object.entries(ROOMS) as [keyof typeof ROOMS, (typeof ROOMS)['days']][];
  const rooms = groups.map(([group, pages]) => (
    <div key={group}>
      <h2>{t(group)}</h2>
      <ul>
        {pages.map(([href, label]) => (
          <li key={href}>
            <Link href={href}>{nav(label)}</Link>
          </li>
        ))}
      </ul>
    </div>
  ));
  return (
    <footer className="nz-doorstep">
      <div className="nz-doorstep-frieze" aria-hidden>
        <OramKolam
          variant={oramForMonth(now.getUTCMonth() + 1)}
          repeats={18}
          className="h-9 w-full max-w-6xl"
        />
      </div>
      <Container size="wide" className="nz-doorstep-in">
        {/* A phone has the five places in its bar, so the whole list waits behind one line. */}
        <details className="nz-rooms-fold">
          <summary>{t('all')}</summary>
          <nav aria-label={t('all')} className="nz-rooms">
            {rooms}
          </nav>
        </details>
        <nav aria-label={t('all')} className="nz-rooms nz-rooms-wide">
          {rooms}
        </nav>
        <div className="nz-doorstep-last">
          <p className="nz-doorstep-name">{brand('name')}</p>
          <p>{t('note')}</p>
          <ul aria-label={t('about')}>
            {ABOUT.map(([href, label]) => (
              <li key={href}>
                <Link href={href}>{nav(label)}</Link>
              </li>
            ))}
          </ul>
          <p>
            {t('made')} © {now.getFullYear()}
          </p>
        </div>
      </Container>
    </footer>
  );
}
