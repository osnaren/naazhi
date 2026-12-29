import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export type ButtonVariant = 'primary' | 'outline' | 'kolam' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  /** A tile lit from behind. One on a screen, for the thing most people came to do. */
  primary: 'nz-press nz-lamp font-semibold',
  /** A slot pressed into the ground. */
  outline: 'nz-press nz-slot font-semibold',
  kolam: 'nz-press nz-slot font-semibold',
  ghost:
    'font-semibold text-ink underline decoration-line-strong decoration-2 underline-offset-[6px] hover:decoration-gold',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-4 text-[1rem] gap-2',
  md: 'min-h-13 px-6 text-[1.1rem] gap-2.5',
  lg: 'min-h-15 px-8 text-[1.24rem] gap-3',
};

/** Shared class list so links can look like buttons without a wrapper element. */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}): string {
  return cn(
    'relative inline-flex items-center justify-center py-1.5 text-center leading-tight select-none',
    'cursor-pointer disabled:pointer-events-none disabled:opacity-45',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', icon, className, children, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
});
