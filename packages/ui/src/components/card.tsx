import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  interactive?: boolean;
}

/** A solid, quiet panel: surface colour, hairline border. Never translucent over imagery. */
export function Card({ as: Tag = 'div', interactive, className, ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        'relative overflow-hidden rounded-[1.25rem] border border-line bg-surface p-6 sm:p-8',
        interactive &&
          'transition-[border-color,background-color] duration-500 ease-out-expo hover:border-line-strong hover:bg-surface-strong',
        className,
      )}
      {...props}
    />
  );
}
