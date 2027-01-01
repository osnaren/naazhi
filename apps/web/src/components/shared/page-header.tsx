import { Container, HEADING_SIZES, Lead, cn } from '@naazhi/ui';
import type { ReactNode } from 'react';
import { TodayKolam } from './today-kolam';

/** How a page opens. The ground it stands on puts its own mark beside the title. */
export function PageHeader({
  title,
  lead,
  locale,
  children,
  aside,
}: {
  title: string;
  lead?: string;
  locale: string;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="nz-opening">
      <TodayKolam className="nz-mark-floor" />
      <i className="nz-mark-leaf" aria-hidden />
      <Container
        size="wide"
        className="relative grid gap-8 pt-28 pb-10 sm:pt-36 sm:pb-14 lg:grid-cols-12 lg:items-end"
      >
        <div className="space-y-5 lg:col-span-8">
          <h1
            lang={locale}
            className={cn('nz-title font-display text-balance text-ink', HEADING_SIZES.hero)}
          >
            {title}
          </h1>
          {lead && <Lead>{lead}</Lead>}
          {children}
        </div>
        {aside && <div className="lg:col-span-4">{aside}</div>}
      </Container>
    </header>
  );
}
