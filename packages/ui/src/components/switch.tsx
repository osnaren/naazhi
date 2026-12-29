'use client';

import { cn } from '../lib/cn';

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
  className?: string;
}

export function Switch({ checked, onCheckedChange, label, description, className }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn('flex w-full items-center justify-between gap-4 text-left', className)}
    >
      <span>
        <span className="block text-base font-semibold text-ink">{label}</span>
        {description && <span className="block text-sm text-muted">{description}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          'relative h-8 w-14 shrink-0 rounded-[5px] shadow-[inset_0_2px_5px_rgb(0_0_0/0.35)] transition-colors duration-200',
          checked ? 'bg-(--nz-lamp-edge)' : 'bg-ink/20',
        )}
      >
        <span
          className={cn(
            'absolute top-1 left-1 h-6 w-6 rounded-[3px] shadow-[0_1.5px_3px_rgb(0_0_0/0.4)] transition-[transform,background-color] duration-200',
            checked ? 'translate-x-6 bg-(--nz-lamp)' : 'bg-surface-strong',
          )}
        />
      </span>
    </button>
  );
}
