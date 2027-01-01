'use client';

import { LOCALE_LABELS, type Locale } from '@naazhi/i18n';
import { cn } from '@naazhi/ui';
import { useLocale } from 'next-intl';
import { useTransition } from 'react';
import { localeQuery } from '@/features/today/selection';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

/** Named after the language it brings. Keeps you on the same page. */
export function LocaleSwitch({ className }: { className?: string }) {
  const next: Locale = useLocale() === 'ta' ? 'en' : 'ta';
  const router = useRouter();
  const pathname = usePathname();
  const feedback = useFeedback();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      lang={next}
      className={cn(
        'min-h-11 cursor-pointer px-2.5 text-base font-semibold text-ink hover:text-gold',
        pending && 'opacity-60',
        className,
      )}
      onClick={() => {
        feedback.play('toggle');
        startTransition(() => {
          router.replace(
            { pathname, query: pathname === '/today' ? localeQuery() : undefined },
            { locale: next, scroll: false },
          );
        });
      }}
    >
      {LOCALE_LABELS[next].native}
    </button>
  );
}
