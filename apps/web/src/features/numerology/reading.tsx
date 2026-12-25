'use client';

import type { DateReading, NameReading } from '@naazhi/numerology';
import { buttonClasses, cn } from '@naazhi/ui';
import { ArrowRight, Check, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import type { NumberCard } from '@/lib/content/number-cards';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useFormatNumber } from './use-format-number';

const label =
  'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case';

/** The reading for a name, laid out like a page from a journal. */
export function Reading({
  reading,
  displayName,
  birth,
  destiny,
  shareUrl,
  numbers,
  grahas,
}: {
  reading: NameReading;
  displayName: string;
  birth: DateReading | null;
  destiny: DateReading | null;
  shareUrl: string;
  numbers: NumberCard[];
  grahas: GrahaCard[];
}) {
  const t = useTranslations('numerology');
  const n = useTranslations('numbers');
  const fmt = useFormatNumber();
  const feedback = useFeedback();
  const [copied, setCopied] = useState(false);
  if (reading.root === null || reading.graha === null) return null;
  const meaning = numbers[reading.root - 1]!;
  const graha = grahas.find((g) => g.id === reading.graha)!;
  const grahaOf = (id: string | null) => grahas.find((g) => g.id === id);

  const share = async () => {
    feedback.play('tap');
    const text = t('shareText', { name: displayName, n: reading.root!, graha: graha.name });
    if (navigator.share) {
      try {
        await navigator.share({ title: displayName, text, url: shareUrl });
        return;
      } catch {
        // Share sheet dismissed; fall back to copying.
      }
    }
    await navigator.clipboard.writeText(`${text} ${shareUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  const stats = [
    reading.compound !== null && { k: t('compound'), v: reading.compound, hint: t('compoundHint') },
    reading.master !== null && { k: t('master'), v: reading.master },
    birth?.root && {
      k: t('birthNumber'),
      v: birth.root,
      hint: t('birthHint'),
      g: grahaOf(birth.graha),
    },
    destiny?.root && {
      k: t('destinyNumber'),
      v: destiny.root,
      hint: t('destinyHint'),
      g: grahaOf(destiny.graha),
    },
  ].filter(Boolean) as { k: string; v: number; hint?: string; g?: GrahaCard }[];

  return (
    <article className="space-y-16" style={{ ['--graha' as string]: graha.color }}>
      <header className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <p className="font-display text-[clamp(8rem,22vw,17rem)] leading-[0.75] text-gold-bright tabular-nums lg:col-span-4">
          {fmt(reading.root)}
        </p>
        <div className="space-y-5 lg:col-span-8">
          <p className={label}>
            {t('nameNumber')} · {displayName}
          </p>
          <h2 className="font-display text-[clamp(2.6rem,5.5vw,5rem)] leading-[0.95] text-ink lang-ta:text-[clamp(2rem,4vw,3.4rem)] lang-ta:leading-[1.2]">
            {meaning.title}
          </h2>
          <p className="text-[1.15rem] leading-relaxed text-ink-soft sm:text-[1.25rem]">
            {t('ruledBy')}{' '}
            <Link
              href={`/grahas/${graha.id}`}
              className="text-ink underline decoration-gold/50 underline-offset-4 hover:decoration-gold"
            >
              {graha.name}
            </Link>{' '}
            <span className="text-muted">· {graha.alt}</span>. {meaning.summary}
          </p>
        </div>
      </header>

      <div className="grid gap-10 border-t border-line pt-10 md:grid-cols-3">
        {[
          { k: n('keywords'), items: meaning.keywords },
          { k: n('strengths'), items: meaning.strengths },
          { k: n('challenges'), items: meaning.challenges },
        ].map((col) => (
          <div key={col.k} className="space-y-4">
            <p className={label}>{col.k}</p>
            <ul className="space-y-2">
              {col.items.map((x) => (
                <li key={x} className="font-display text-2xl leading-snug text-ink lang-ta:text-lg">
                  {x}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <p className={cn(label, 'lg:col-span-4')}>{n('reading')}</p>
        <div className="space-y-5 lg:col-span-8">
          {meaning.reading.map((p, i) => (
            <p key={i} className="text-[1.1rem] leading-[1.75] text-pretty text-ink-soft">
              {p}
            </p>
          ))}
        </div>
      </div>

      {stats.length > 0 && (
        <dl className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.k}
              className="space-y-2 border-b border-line py-6 sm:pr-6 lg:border-r lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:border-r-0"
            >
              <dt className={label}>{s.k}</dt>
              <dd className="flex items-baseline gap-3">
                <span className="font-display text-5xl text-ink tabular-nums">{fmt(s.v)}</span>
                {s.g && <span className="text-ink-soft">{s.g.name}</span>}
              </dd>
              {s.hint && <p className="text-sm leading-relaxed text-muted">{s.hint}</p>}
            </div>
          ))}
        </dl>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href={`/numbers/${reading.root}`} className={buttonClasses()}>
          {t('readMore', { n: reading.root })} <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link href={`/grahas/${graha.id}`} className={buttonClasses({ variant: 'outline' })}>
          {t('meetGraha', { graha: graha.name })}
        </Link>
        <button type="button" onClick={share} className={buttonClasses({ variant: 'ghost' })}>
          {copied ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Share2 className="size-4" aria-hidden />
          )}
          <span aria-live="polite">{copied ? t('copied') : t('share')}</span>
        </button>
      </div>
    </article>
  );
}
