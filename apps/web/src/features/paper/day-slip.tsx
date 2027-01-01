import type { Locale } from '@naazhi/i18n';
import type { CSSProperties, ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { quickPaper } from './day';
import { dateWords } from './words';
import './day-slip.css';

/** One date as a strip of its own day's paper. Pressing it opens the sheet of that day. */
export function DaySlip({
  date,
  city,
  locale,
  note,
  big,
  children,
}: {
  date: string;
  city: string;
  locale: Locale;
  /** A few words under the month: the Tamil date, how far away it is. */
  note?: ReactNode;
  big?: boolean;
  children?: ReactNode;
}) {
  const paper = quickPaper(date);
  return (
    <Link
      href={{ pathname: '/', query: { date, city } }}
      prefetch={false}
      className="ds-slip"
      data-big={big || undefined}
      style={{ '--slip': paper.ground, '--slip-ink': paper.ink } as CSSProperties}
    >
      <span className="ds-slip-n">{Number(date.slice(8))}</span>
      <span className="ds-slip-d">
        <b>{dateWords(date, locale, { weekday: 'long' })}</b>
        <small>{dateWords(date, locale, { month: 'long', year: 'numeric' })}</small>
        {note && <small>{note}</small>}
      </span>
      {children && <span className="ds-slip-in">{children}</span>}
    </Link>
  );
}
