import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface OlaiSurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  /** A line in a poet's hand above the text. */
  epigraph?: ReactNode;
  /** The two holes the cord goes through. */
  bindingHoles?: boolean;
}

/** A palm leaf, whatever ground it lies on. */
export function OlaiSurface({
  as: Tag = 'div',
  epigraph,
  bindingHoles = true,
  className,
  children,
  ...props
}: OlaiSurfaceProps) {
  return (
    <Tag
      className={cn(
        'nz-leaf olai-grain relative overflow-hidden rounded-[10px_6px_12px_7px] bg-olai p-6 text-olai-ink sm:p-9',
        'shadow-[0_18px_34px_-16px_rgb(0_0_0/0.5)]',
        className,
      )}
      {...props}
    >
      {bindingHoles && (
        <>
          <i aria-hidden className="nz-leaf-hole left-3 sm:left-4" />
          <i aria-hidden className="nz-leaf-hole right-3 sm:right-4" />
        </>
      )}
      <div className={cn('relative', bindingHoles && 'px-3 sm:px-4')}>
        {epigraph && <p className="mb-4 font-epigraph text-base text-olai-soft">{epigraph}</p>}
        {children}
      </div>
    </Tag>
  );
}
