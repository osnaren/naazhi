import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'gold' | 'muted' | 'kungumam';
}

const TONES = {
  gold: 'bg-gold text-bg',
  muted: 'bg-ink/12 text-ink-soft',
  kungumam: 'bg-kungumam text-bg',
} as const;

/** A word stamped on something. */
export function Badge({ tone = 'gold', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2px] px-2 pt-0.5 text-[0.9rem] font-semibold',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
