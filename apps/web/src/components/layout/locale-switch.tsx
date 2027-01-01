'use client';

import { LOCALE_LABELS, type Locale } from '@naazhi/i18n';
import { cn } from '@naazhi/ui';
import { useLocale } from 'next-intl';
import { useTransition } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';

/** What a page's address may say. Anything else, such as a name in an old link, is left behind. */
const KEPT = ['city', 'date', 'view', 'method', 'rev', 'at'];
const query = () =>
  Object.fromEntries(
    [...new URLSearchParams(window.location.search)].filter(([key]) => KEPT.includes(key)),
  );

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
        'min-h-11 cursor-pointer px-1.5 text-base font-semibold text-ink hover:text-gold min-[22.5rem]:px-2.5',
        pending && 'opacity-60',
        className,
      )}
      onClick={() => {
        feedback.play('toggle');
        startTransition(() => {
          router.replace({ pathname, query: query() }, { locale: next, scroll: false });
        });
      }}
    >
      {LOCALE_LABELS[next].native}
    </button>
  );
}
