import type { Locale } from '@naazhi/i18n';
import { Container } from '@naazhi/ui';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { TodayKolam } from '../shared/today-kolam';

/** Every page by name, over the doorstep with today's kolam on it. */
export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const nav = await getTranslations({ locale, namespace: 'nav' });
  const brand = await getTranslations({ locale, namespace: 'brand' });
  const pages = [
    ['/today', nav('today')],
    ['/calendar', nav('calendar')],
    ['/numerology', nav('numerology')],
    ['/grahas', nav('grahas')],
    ['/rasis', nav('rasis')],
    ['/nakshatras', nav('nakshatras')],
    ['/numbers', nav('numbers')],
    ['/learn', nav('learn')],
    ['/glossary', nav('glossary')],
    ['/journey', nav('journey')],
    ['/roadmap', nav('roadmap')],
  ] as const;
  return (
    <footer className="nz-doorstep">
      <TodayKolam className="nz-doorstep-kolam" />
      <Container size="wide" className="relative grid gap-10 pt-16 pb-10 lg:grid-cols-2">
        <div className="max-w-md space-y-3">
          <p className="font-display text-4xl">{brand('name')}</p>
          <p className="text-sm leading-relaxed opacity-90">{t('note')}</p>
          <p className="text-sm opacity-90">
            {t('made')} · © {new Date().getFullYear()}
          </p>
        </div>
        <nav aria-label={t('explore')}>
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {pages.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex min-h-11 items-center text-lg font-semibold underline-offset-4 hover:underline"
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
