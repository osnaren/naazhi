import { Container } from '@naazhi/ui';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

/** The way back to the list this page belongs to. */
export function Crumb({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="nz-crumb">
      <ArrowLeft className="size-4" aria-hidden />
      {children}
    </Link>
  );
}

/** Small known things about a page's subject: what it is called, then what it is. */
export function Facts({
  items,
}: {
  items: readonly { readonly name: string; readonly value: ReactNode }[];
}) {
  return (
    <dl className="nz-facts">
      {items.map((item) => (
        <div key={item.name}>
          <dt>{item.name}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

interface Neighbour {
  readonly href: string;
  readonly name: string;
  readonly mark?: ReactNode;
}

/** The one before and the one after, so a set can be walked through without going back. */
export function Neighbours({
  label,
  prev,
  next,
}: {
  label: string;
  prev: Neighbour;
  next: Neighbour;
}) {
  return (
    <Container size="wide">
      <nav className="nz-neighbours" aria-label={label}>
        <Link href={prev.href} rel="prev">
          <ArrowLeft aria-hidden />
          {prev.mark}
          <b>{prev.name}</b>
        </Link>
        <Link href={next.href} rel="next">
          <b>{next.name}</b>
          {next.mark}
          <ArrowRight aria-hidden />
        </Link>
      </nav>
    </Container>
  );
}
