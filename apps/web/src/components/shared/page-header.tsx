import { Container, cn } from '@naazhi/ui';
import type { ReactNode } from 'react';
import { Crumb } from './atlas-parts';
import { TodayKolam } from './today-kolam';

/**
 * How a page opens: what it is, one line about it, and then the thing itself. On a phone the page's
 * own work has to begin on the first screen, so the title stays small enough to leave it room.
 */
export function PageHeader({
  title,
  lead,
  locale,
  back,
  children,
}: {
  title: string;
  lead?: string;
  locale: string;
  /** The way back to the list this page belongs to. */
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <header className="nz-opening">
      <TodayKolam className="nz-mark-floor" />
      <i className="nz-mark-leaf" aria-hidden />
      <Container size="wide" className="nz-opening-in">
        {back && <Crumb href={back.href}>{back.label}</Crumb>}
        <h1 lang={locale} className={cn('nz-title font-display text-balance text-ink')}>
          {title}
        </h1>
        {lead && <p className="nz-opening-lead">{lead}</p>}
        {children}
      </Container>
    </header>
  );
}
