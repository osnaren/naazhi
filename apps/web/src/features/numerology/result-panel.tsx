'use client';

import { getGraha, getNumber } from '@naazhi/content';
import { pick } from '@naazhi/i18n';
import type { DateReading, NameReading } from '@naazhi/numerology';
import { Badge, buttonClasses, Card, cn } from '@naazhi/ui';
import { ArrowRight, Check, Share2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useFormatNumber } from './use-format-number';

export interface ResultPanelProps {
  reading: NameReading;
  displayName: string;
  birth: DateReading | null;
  destiny: DateReading | null;
  shareUrl: string;
}

export function ResultPanel({ reading, displayName, birth, destiny, shareUrl }: ResultPanelProps) {
  const t = useTranslations('numerology');
  const locale = useLocale();
  const fmt = useFormatNumber();
  const feedback = useFeedback();
  const [copied, setCopied] = useState(false);
  if (reading.root === null || reading.graha === null) return null;

  const meaning = getNumber(reading.root);
  const graha = getGraha(reading.graha);
  const grahaName = pick(graha.name, locale);

  const share = async () => {
    feedback.play('tap');
    const text = t('shareText', { name: displayName, n: reading.root!, graha: grahaName });
    if (navigator.share) {
      try {
        await navigator.share({ title: displayName, text, url: shareUrl });
        return;
      } catch {
        // Share sheet dismissed; fall through to copying.
      }
    }
    await navigator.clipboard.writeText(`${text} ${shareUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <Card className="space-y-8 border-line-strong bg-surface-strong">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <div
          data-root-number
          className="relative flex size-36 shrink-0 items-center justify-center rounded-full border border-gold/50 shadow-[0_0_80px_-10px_var(--nz-glow)]"
          style={{
            background: `radial-gradient(circle at 35% 30%, ${graha.visual.glow}33, transparent 65%)`,
          }}
        >
          <span className="font-display text-7xl font-light text-gold tabular-nums">
            {fmt(reading.root)}
          </span>
          <span
            className="glyph absolute -right-1 -bottom-1 flex size-11 items-center justify-center rounded-full border border-line bg-bg text-xl"
            style={{ color: graha.visual.glow }}
          >
            {graha.glyph}
          </span>
        </div>
        <div className="space-y-3">
          <p className="text-xs tracking-[0.22em] text-muted uppercase">{t('nameNumber')}</p>
          <h2 className="font-display text-4xl leading-tight text-ink">
            {pick(meaning.title, locale)}
          </h2>
          <p className="text-ink-soft">
            {t('ruledBy')}{' '}
            <Link
              href={`/grahas/${graha.id}`}
              className="text-gold underline-offset-4 hover:underline"
            >
              {grahaName}
            </Link>
            {locale === 'en' && <span className="text-muted"> ({graha.transliteration})</span>}
          </p>
        </div>
      </div>

      <p className="text-lg leading-relaxed text-pretty text-ink-soft">
        {pick(meaning.summary, locale)}
      </p>

      <ul className="flex flex-wrap gap-2">
        {pick(meaning.keywords, locale).map((k) => (
          <li key={k}>
            <Badge tone="muted" className="tracking-normal text-ink-soft normal-case">
              {k}
            </Badge>
          </li>
        ))}
      </ul>

      <dl className="grid gap-3 sm:grid-cols-3">
        {reading.compound !== null && (
          <Stat label={t('compound')} value={fmt(reading.compound)} hint={t('compoundHint')} />
        )}
        {reading.master !== null && <Stat label={t('master')} value={fmt(reading.master)} />}
        {birth?.root && (
          <Stat
            label={t('birthNumber')}
            value={fmt(birth.root)}
            hint={t('birthHint')}
            graha={birth.graha}
          />
        )}
        {destiny?.root && (
          <Stat
            label={t('destinyNumber')}
            value={fmt(destiny.root)}
            hint={t('destinyHint')}
            graha={destiny.graha}
          />
        )}
      </dl>

      <div className="flex flex-wrap gap-3">
        <Link href={`/numbers/${reading.root}`} className={buttonClasses({ size: 'sm' })}>
          {t('readMore', { n: reading.root })} <ArrowRight className="size-4" aria-hidden />
        </Link>
        <Link
          href={`/grahas/${graha.id}`}
          className={buttonClasses({ size: 'sm', variant: 'outline' })}
        >
          {t('meetGraha', { graha: grahaName })}
        </Link>
        <button
          type="button"
          onClick={share}
          className={buttonClasses({ size: 'sm', variant: 'ghost' })}
        >
          {copied ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Share2 className="size-4" aria-hidden />
          )}
          <span aria-live="polite">{copied ? t('copied') : t('share')}</span>
        </button>
      </div>
    </Card>
  );
}

function Stat({
  label,
  value,
  hint,
  graha,
}: {
  label: string;
  value: string;
  hint?: string;
  graha?: string | null;
}) {
  const locale = useLocale();
  const g = graha ? getGraha(graha as Parameters<typeof getGraha>[0]) : null;
  return (
    <div className={cn('rounded-2xl border border-line p-4')}>
      <dt className="text-xs tracking-[0.16em] text-muted uppercase">{label}</dt>
      <dd className="mt-1 flex items-baseline gap-2">
        <span className="font-display text-3xl text-ink tabular-nums">{value}</span>
        {g && (
          <span className="text-sm text-ink-soft">
            <span className="glyph" style={{ color: g.visual.glow }}>
              {g.glyph}
            </span>{' '}
            {pick(g.name, locale)}
          </span>
        )}
      </dd>
      {hint && <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}
