import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'gold' | 'muted' | 'kungumam';
}

const TONES = {
  gold: 'border-gold/40 text-gold',
  muted: 'border-line text-muted',
  kungumam: 'border-kungumam/50 text-kungumam',
} as const;

export function Badge({ tone = 'gold', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[0.65rem] tracking-[0.14em] uppercase lang-ta:font-sans lang-ta:text-[0.75rem] lang-ta:normal-case',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
