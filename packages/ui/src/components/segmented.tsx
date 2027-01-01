'use client';

import { useId, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  description?: string;
}

export interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
  size?: 'sm' | 'md';
}

/** One of a few: a slot with a lit tile that sits on the choice. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  size = 'md',
}: SegmentedProps<T>) {
  const name = useId();
  return (
    <fieldset
      className={cn(
        'inline-flex flex-wrap items-stretch gap-1 rounded-[5px] bg-ink/10 p-1 shadow-[inset_0_1.5px_4px_rgb(0_0_0/0.25)]',
        className,
      )}
    >
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={option.value}
            title={option.description}
            className={cn(
              'relative inline-flex cursor-pointer items-center justify-center rounded-[3px] text-center font-semibold transition-colors duration-200 has-focus-visible:outline-3 has-focus-visible:outline-gold',
              size === 'sm' ? 'min-h-10 px-3 text-[0.98rem]' : 'min-h-11 px-4 text-[1.06rem]',
              checked
                ? 'bg-(--nz-lamp) text-(--nz-lamp-ink) shadow-[0_1.5px_3px_rgb(0_0_0/0.35)]'
                : 'text-ink-soft hover:text-ink',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        );
      })}
    </fieldset>
  );
}
