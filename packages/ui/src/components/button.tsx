import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';

export type ButtonVariant = 'primary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-bg hover:bg-gold-bright',
  outline: 'border border-line-strong text-ink hover:border-ink hover:bg-ink hover:text-bg',
  ghost: 'text-ink-soft hover:text-ink hover:bg-surface',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[0.85rem] gap-2',
  md: 'h-12 px-6 text-[0.95rem] gap-2.5',
  lg: 'h-14 px-8 text-base gap-3',
};

/** Shared class list so links can look like buttons without a wrapper element. */
export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}): string {
  return cn(
    'relative inline-flex items-center justify-center rounded-full font-medium',
    'transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-out-expo',
    'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45',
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
  { variant, size, icon, className, children, type = 'button', ...props },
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
