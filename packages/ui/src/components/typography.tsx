import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

/** A short line over a heading that says where you are. Leave it out when the heading says it. */
export function Eyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-base font-semibold text-gold', className)} {...props} />;
}

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: ElementType;
  size?: 'hero' | 'xl' | 'lg' | 'md';
}

export const HEADING_SIZES = {
  hero: 'text-[clamp(3rem,12vw,7.5rem)] leading-[0.94] lang-ta:text-[clamp(2.1rem,9.4vw,5.6rem)] lang-ta:leading-[1.12]',
  xl: 'text-[clamp(2.5rem,8vw,5rem)] leading-[0.98] lang-ta:text-[clamp(2.1rem,6.6vw,3.9rem)] lang-ta:leading-[1.16]',
  lg: 'text-[clamp(2rem,5.4vw,3.1rem)] leading-[1.04] lang-ta:text-[clamp(1.75rem,4.8vw,2.6rem)] lang-ta:leading-[1.22]',
  md: 'text-[1.7rem] leading-tight lang-ta:text-[1.5rem] lang-ta:leading-snug',
} as const;

export function Heading({ as: Tag = 'h2', size = 'lg', className, ...props }: HeadingProps) {
  return (
    <Tag
      className={cn('font-display text-balance text-ink', HEADING_SIZES[size], className)}
      {...props}
    />
  );
}

export function Lead({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'max-w-2xl text-[1.18rem] leading-normal text-pretty text-ink-soft sm:text-[1.32rem] lang-ta:text-[1.1rem] lang-ta:leading-relaxed lang-ta:sm:text-[1.2rem]',
        className,
      )}
      {...props}
    />
  );
}
