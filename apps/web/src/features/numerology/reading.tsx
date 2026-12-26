'use client';

import { toTamilNumerals } from '@naazhi/i18n';
import type { DateReading, NameReading } from '@naazhi/numerology';
import { buttonClasses, cn, kolamFromName, OlaiSurface, SikkuKolam } from '@naazhi/ui';
import { ArrowRight, Check, Download, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import type { NumberCard } from '@/lib/content/number-cards';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useFormatNumber } from './use-format-number';

const label =
  'font-mono text-[0.68rem] tracking-[0.2em] text-muted uppercase lang-ta:font-sans lang-ta:text-sm lang-ta:normal-case';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildOlaiSvgCard(input: {
  name: string;
  root: number;
  total: number;
  grahaName: string;
  grahaAlt: string;
  title: string;
}): string {
  const diagram = kolamFromName(input.name, input.root);
  const tamilNum = toTamilNumerals(input.root);
  const pullis = diagram.pullis
    .map((p) => `<circle cx="${p.x}" cy="${p.y}" r="1.9" fill="#4e3b24" opacity="0.72" />`)
    .join('');
  const paths = diagram.paths
    .map(
      (d) =>
        `<path d="${d}" stroke="#bc3423" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" />`,
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 480" width="900" height="480">
  <rect width="900" height="480" rx="22" fill="#f1e6ce" />
  <rect x="0" y="0" width="900" height="18" fill="#1b1714" />
  <rect x="0" y="462" width="900" height="18" fill="#1b1714" />
  <rect x="20" y="34" width="860" height="412" rx="14" fill="none" stroke="#9a6918" stroke-opacity="0.45" stroke-width="1.5" />
  <rect x="28" y="42" width="844" height="396" rx="10" fill="none" stroke="#9a6918" stroke-opacity="0.25" stroke-width="1" />
  <circle cx="48" cy="240" r="9" fill="#1b1714" />
  <circle cx="852" cy="240" r="9" fill="#1b1714" />
  <text x="86" y="100" fill="#9a6918" font-family="ui-monospace, monospace" font-size="13" letter-spacing="3">NAAZHI · நாழி · PANAI OLAI READING</text>
  <text x="86" y="168" fill="#1b1510" font-family="Georgia, serif" font-size="52">${escapeXml(input.name)}</text>
  <text x="86" y="206" fill="#5e4b35" font-family="Georgia, serif" font-style="italic" font-size="24">${escapeXml(input.title)}</text>
  <text x="86" y="314" fill="#bc3423" font-family="Georgia, serif" font-size="96">${input.root}</text>
  <text x="160" y="308" fill="#9a6918" font-family="serif" font-size="44">${tamilNum}</text>
  <text x="86" y="362" fill="#4e4234" font-family="system-ui, sans-serif" font-size="18">Ruled by ${escapeXml(input.grahaName)} (${escapeXml(input.grahaAlt)}) · Compound ${input.total}</text>
  <text x="86" y="408" fill="#847866" font-family="ui-monospace, monospace" font-size="12">naazhi.vercel.app</text>
  <svg x="540" y="100" width="260" height="260" viewBox="${diagram.viewBox}">
    ${pullis}
    ${paths}
  </svg>
</svg>`;
}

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
  const [saved, setSaved] = useState(false);
  if (reading.root === null || reading.graha === null) return null;
  const meaning = numbers[reading.root - 1]!;
  const graha = grahas.find((g) => g.id === reading.graha)!;
  const grahaOf = (id: string | null) => grahas.find((g) => g.id === id);

  const downloadOlaiCard = () => {
    feedback.play('kolamDraw');
    const svg = buildOlaiSvgCard({
      name: displayName,
      root: reading.root!,
      total: reading.total,
      grahaName: graha.name,
      grahaAlt: graha.alt,
      title: meaning.title,
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naazhi-${displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'olai'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    setSaved(true);
    setTimeout(() => setSaved(false), 2400);
  };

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

      {/* Personal Sikku Kolam Signature on a bound Panai Olai manuscript leaf */}
      <OlaiSurface sattam epigraph={t('personalKolam')}>
        <div className="grid items-center gap-6 sm:grid-cols-12">
          <div className="flex justify-center sm:col-span-4">
            <SikkuKolam
              name={displayName}
              rootNumber={reading.root}
              kaaviAccent
              strokeWidth={1.6}
              className="size-40 text-olai-ink sm:size-44"
            />
          </div>
          <div className="space-y-3 sm:col-span-8">
            <p className="font-mono text-[0.66rem] tracking-[0.18em] text-kungumam uppercase">
              {displayName} · {reading.root} ({toTamilNumerals(reading.root)})
            </p>
            <p className="font-display text-2xl text-olai-ink sm:text-3xl">{meaning.title}</p>
            <p className="text-sm leading-relaxed text-olai-soft">
              {t('ruledBy')} <strong className="text-olai-ink">{graha.name}</strong> ({graha.alt}) ·{' '}
              {t('total')} {fmt(reading.total)}
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={downloadOlaiCard}
                className={buttonClasses({ variant: 'primary', size: 'sm' })}
              >
                {saved ? (
                  <Check className="size-3.5" aria-hidden />
                ) : (
                  <Download className="size-3.5" aria-hidden />
                )}
                <span aria-live="polite">{saved ? t('cardSaved') : t('downloadCard')}</span>
              </button>
            </div>
          </div>
        </div>
      </OlaiSurface>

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
