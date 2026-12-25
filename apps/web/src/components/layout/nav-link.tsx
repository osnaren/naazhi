'use client';

import { cn } from '@naazhi/ui';
import type { ReactNode } from 'react';
import { Link, usePathname } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

export function NavLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  const feedback = useFeedback();
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      onClick={() => feedback.play('tap')}
      onPointerEnter={() => feedback.play('hover')}
      className={cn(
        'relative inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[0.9rem] transition-colors duration-300',
        active ? 'text-ink' : 'text-ink-soft hover:text-ink',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-1 rounded-full bg-gold transition-[opacity,transform] duration-500 ease-out-expo',
          active ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
        )}
      />
      {children}
    </Link>
  );
}
