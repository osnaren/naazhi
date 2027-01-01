import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { OramKolam } from '../kolam/oram-kolam';
import { cn } from '../lib/cn';

export interface AdhishthanaRuleProps {
  /** What the part below is called. */
  label?: ReactNode;
  className?: string;
}

/**
 * Ends one part of a page and begins the next: a name, and a complete Tamil Oram kolam border
 * with finished finials (never clipped mid-loop).
 */
export function AdhishthanaRule({ label, className }: AdhishthanaRuleProps) {
  return (
    <div className={cn('flex items-center gap-4', className)}>
      {label && (
        <h2 className="shrink-0 font-display text-[1.6rem] leading-tight text-balance text-ink max-sm:shrink sm:max-w-[78%] sm:text-[2rem]">
          {label}
        </h2>
      )}
      <div
        aria-hidden
        className="hidden min-w-12 flex-1 overflow-hidden text-kolam opacity-80 sm:block"
      >
        <OramKolam variant="wave-braid" repeats={10} className="h-5 w-full max-w-[360px]" />
      </div>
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
