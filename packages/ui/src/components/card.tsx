import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  interactive?: boolean;
}

/** Something lying on the ground of the page: a leaf, a slab, a sheet, a pane of sky. */
export function Card({ as: Tag = 'div', interactive, className, ...props }: CardProps) {
  return (
    <Tag
      data-interactive={interactive || undefined}
      className={cn('nz-panel overflow-hidden p-5 sm:p-7', className)}
      {...props}
    />
  );
}
