import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  interactive?: boolean;
}

/** Frosted panel used for results, tool tiles and side notes. */
export function Card({ as: Tag = 'div', interactive, className, ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        'glass relative overflow-hidden rounded-3xl p-6 sm:p-8',
        interactive &&
          'transition-[border-color,transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_30px_80px_-40px_var(--nz-glow)]',
        className,
      )}
      {...props}
    />
  );
}
