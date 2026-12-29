import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface AdhishthanaRuleProps {
  /** What the part below is called. */
  label?: ReactNode;
  className?: string;
}

/** Ends one part of a page and begins the next: a name, and a kolam line running to the edge. */
export function AdhishthanaRule({ label, className }: AdhishthanaRuleProps) {
  return (
    <div className={cn('flex items-center gap-4', className)}>
      {label && (
        <h2 className="max-w-[80%] font-display text-[1.6rem] leading-tight text-balance text-ink sm:text-[2rem]">
          {label}
        </h2>
      )}
      <span aria-hidden className="nz-kolam-rule min-w-11 flex-1 text-kolam opacity-80" />
    </div>
  );
}

export interface KuduFrameProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  interactive?: boolean;
}

/** A panel on the ground of the page. */
export function KuduFrame({
  as: Tag = 'div',
  interactive = false,
  className,
  children,
  ...props
}: KuduFrameProps) {
  return (
    <Tag
      data-interactive={interactive || undefined}
      className={cn('nz-panel p-5 sm:p-7', className)}
      {...props}
    >
      {children}
    </Tag>
  );
}
