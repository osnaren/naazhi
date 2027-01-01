'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { placeOf, type Place } from './places-bar';

const ITEMS: readonly { id: Place; href: string }[] = [
  { id: 'today', href: '/' },
  { id: 'calendar', href: '/calendar' },
  { id: 'tools', href: '/tools' },
  { id: 'sky', href: '/sky' },
  { id: 'learn', href: '/learn' },
];

/** Five clear pillars in the desktop top bar. Hidden below 900px where the folded pad bar takes over. */
export function DesktopNav() {
  const t = useTranslations('paper.places');
  const pathname = usePathname();
  const feedback = useFeedback();
  const here = placeOf(pathname);

  return (
    <nav aria-label={t('label')} className="nz-desktop-nav">
      <ul>
        {ITEMS.map(({ id, href }) => (
          <li key={id}>
            <Link
              href={href}
              aria-current={here === id ? 'page' : undefined}
              onClick={() => feedback.play('tap')}
            >
              <span>{t(id)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
