import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name. Required because the button shows only an icon. */
  label: string;
  active?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, active, className, children, type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-11 cursor-pointer items-center justify-center rounded-[4px] text-ink',
        'transition-[color,background-color,transform] duration-150 hover:bg-ink/10 active:translate-y-px',
        active && 'bg-ink/12 text-gold',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
