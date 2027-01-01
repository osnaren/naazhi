'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { groundOf } from './ground';
import { isPaper } from './site-chrome';

export type Place = 'today' | 'calendar' | 'tools' | 'sky' | 'learn';

/** Everything on the site belongs to one of five clear places. */
export function placeOf(pathname: string): Place | null {
  const [, first = ''] = pathname.split('/');
  if (first === '' || first === 'today') return 'today';
  if (first === 'calendar') return 'calendar';
  if (
    [
      'tools',
      'dasa',
      'lagnam',
      'kolam',
      'numerology',
      'jathagam',
      'porutham',
      'muhurtham',
      'naming',
    ].includes(first)
  )
    return 'tools';
  if (['sky', 'grahas', 'rasis', 'nakshatras', 'numbers', 'journey', 'portrait'].includes(first))
    return 'sky';
  if (['learn', 'glossary', 'sources', 'privacy', 'roadmap'].includes(first)) return 'learn';
  return null;
}

/**
 * One family, cut like a printer's block: solid shapes with the paper showing through, and a dot
 * from the kolam in each.
 */
const MARKS: Record<Place, ReactNode> = {
  // A torn sheet with the sun's path on it.
  today: (
    <path
      fillRule="evenodd"
      d="M5 5.4 7 4l2 1.5 2.4-1.7 2.3 1.6L16 3.9l2.2 1.6 2.3-1.7L23 5.5V25H5zm3 13.8h12a6 6 0 0 0-12 0zm6-3.1a1.6 1.6 0 1 1 0 3.1 1.6 1.6 0 0 1 0-3.1zM8 21v1.6h12V21z"
    />
  ),
  // The pullis of a month, one of them looped.
  calendar: (
    <>
      <path
        fillRule="evenodd"
        d="M4 4h20v21H4zm2.6 5v13.4h14.8V9zM8 5.6v1.6h2V5.6zm10 0v1.6h2V5.6z"
      />
      <circle cx="10" cy="12.7" r="1.5" />
      <circle cx="14" cy="12.7" r="1.5" />
      <circle cx="18" cy="12.7" r="1.5" />
      <circle cx="10" cy="18.4" r="1.5" />
      <path
        fillRule="evenodd"
        d="M16 15.2a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6zm0 1.4a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8z"
      />
      <circle cx="16" cy="18.5" r="1" />
    </>
  ),
  // The water clock: a small bowl afloat in a large one.
  tools: (
    <>
      <path d="M9.6 8.4h8.8a4.4 4.4 0 0 1-8.8 0z" />
      <circle cx="14" cy="5" r="1.5" />
      <path
        fillRule="evenodd"
        d="M3 13h22c0 7-4.4 11.6-11 11.6S3 20 3 13zm3.4 2.4c.6 1 1.9 1 2.6 0h2.4c.6 1 1.9 1 2.6 0h2.4c.7 1 2 1 2.6 0h2.6l-.2 1.4c-1 .8-2.8.8-3.8 0-1 .8-2.6.8-3.6 0-1 .8-2.6.8-3.6 0-1 .8-2.7.8-3.8 0z"
      />
    </>
  ),
  // A ringed sky dome with a crescent and guiding star.
  sky: (
    <>
      <path
        fillRule="evenodd"
        d="M14 4a10 10 0 1 0 10 10A10 10 0 0 0 14 4Zm0 2.3A7.7 7.7 0 1 1 6.3 14 7.7 7.7 0 0 1 14 6.3Z"
      />
      <path d="M15.4 9.1a4.9 4.9 0 1 0 3.3 8.5 3.9 3.9 0 0 1-3.3-8.5Z" />
      <circle cx="18.3" cy="10.2" r="1.45" />
    </>
  ),
  // Palm leaves between their boards, tied.
  learn: (
    <>
      <path d="M2 6.6h24V10H2zM2 19.6h24V23H2z" />
      <path d="M3.4 11.2h21.2v1.7H3.4zM3.4 14h21.2v1.7H3.4zM3.4 16.8h21.2v1.7H3.4z" />
      <path className="nz-places-cord" d="M8.4 4.6v20.6M19.6 4.6v20.6" />
    </>
  ),
};

const HREF: Record<Place, string> = {
  today: '/',
  calendar: '/calendar',
  tools: '/tools',
  sky: '/sky',
  learn: '/learn',
};

/**
 * The four places, on the folded lower edge of the pad: today's paper, with the coming days showing
 * under it. Away from the daily pages the edge is made of what the page stands on.
 */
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
      data-made={groundOf(pathname)}
    >
      <ul>
        {(Object.keys(HREF) as Place[]).map((place) => (
          <li key={place}>
            <Link
              href={HREF[place]}
              aria-current={here === place ? 'page' : undefined}
              onClick={() => feedback.play('tap')}
            >
              <svg viewBox="0 0 28 28" aria-hidden>
                {MARKS[place]}
              </svg>
              <span>{t(place)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <i aria-hidden />
    </nav>
  );
}
