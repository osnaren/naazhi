import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export function Eyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 text-xs font-medium tracking-[0.28em] text-gold uppercase',
        'before:h-px before:w-8 before:bg-gold/60',
        className,
      )}
      {...props}
    />
  );
}

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: ElementType;
  size?: 'hero' | 'xl' | 'lg' | 'md';
}

const HEADING_SIZES = {
  hero: 'text-[clamp(3rem,9vw,8.5rem)] leading-[0.92] tracking-[-0.03em] lang-ta:text-[clamp(2.4rem,7vw,6.5rem)]',
  xl: 'text-[clamp(2.25rem,5vw,4.5rem)] leading-[1] tracking-[-0.02em]',
  lg: 'text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1] tracking-[-0.01em]',
  md: 'text-2xl leading-tight',
} as const;

export function Heading({ as: Tag = 'h2', size = 'lg', className, ...props }: HeadingProps) {
  return (
    <Tag
      className={cn(
        'font-display font-light text-balance text-ink',
        HEADING_SIZES[size],
        className,
      )}
      {...props}
    />
  );
}

export function Lead({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'max-w-2xl text-lg leading-relaxed text-pretty text-ink-soft sm:text-xl',
        className,
      )}
      {...props}
    />
  );
}
