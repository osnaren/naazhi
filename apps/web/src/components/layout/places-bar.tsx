'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { isPaper } from './site-chrome';

type Place = 'today' | 'calendar' | 'tools' | 'learn';

/** Everything on the site belongs to one of four places. */
export function placeOf(pathname: string): Place | null {
  const [, first = ''] = pathname.split('/');
  if (first === '' || first === 'today') return 'today';
  if (first === 'calendar') return 'calendar';
  if (first === 'tools' || first === 'numerology') return 'tools';
  if (
    [
      'learn',
      'grahas',
      'rasis',
      'nakshatras',
      'numbers',
      'glossary',
      'journey',
      'roadmap',
    ].includes(first)
  )
    return 'learn';
  return null;
}

/** Drawn for these four, from things in a Tamil home: a torn sheet, a month, a lamp, a palm leaf. */
const ICONS: Record<Place, ReactNode> = {
  today: (
    <>
      <path d="M5 5.5l2-1.2 2 1.4 2-1.4 2 1.4 2-1.4 2 1.4 2-1.2V20H5z" />
      <path d="M10 10.5l2.4-1.3V16.5" />
    </>
  ),
  calendar: (
    <>
      <path d="M4 6h16v14H4zM4 10.5h16M9.3 10.5V20M14.6 10.5V20M4 15.2h16" />
      <path d="M8 3.5V6M16 3.5V6" />
    </>
  ),
  tools: (
    <>
      <path d="M4.5 12.5c0 4.6 3.4 7 7.5 7s7.5-2.4 7.5-7z" />
      <path d="M12 9.8c-1.8-1.9-.7-4 0-6.3.9 2.3 1.8 4.4 0 6.3z" />
    </>
  ),
  learn: (
    <>
      <path d="M2.5 8h19M2.5 12h19M2.5 16h19M2.5 8v8M21.5 8v8" />
      <path d="M8 5.5v13M16 5.5v13" />
    </>
  ),
};

const HREF: Record<Place, string> = {
  today: '/',
  calendar: '/calendar',
  tools: '/tools',
  learn: '/learn',
};

/** The four places, always under the thumb on a phone. */
export function PlacesBar() {
  const t = useTranslations('paper.places');
  const pathname = usePathname();
  const feedback = useFeedback();
  const here = placeOf(pathname);
  return (
    <nav
      aria-label={t('label')}
      className="nz-places"
      data-paper={isPaper(pathname) || undefined}
    >
      <ul>
        {(Object.keys(HREF) as Place[]).map((place) => (
          <li key={place}>
            <Link
              href={HREF[place]}
              aria-current={here === place ? 'page' : undefined}
              onClick={() => feedback.play('tap')}
            >
              <svg viewBox="0 0 24 24" aria-hidden>
                {ICONS[place]}
              </svg>
              {t(place)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
