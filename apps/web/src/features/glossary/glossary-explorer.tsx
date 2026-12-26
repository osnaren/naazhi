'use client';

import { GLOSSARY_TERMS, type GlossaryCategory } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Badge, cn } from '@naazhi/ui';
import { Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';

const CATEGORIES: readonly GlossaryCategory[] = ['time', 'sky', 'chart', 'tradition'];

/** Searchable, category-filtered bilingual Tamil astrology glossary (Agaraadhi). */
export function GlossaryExplorer({ locale }: { locale: Locale }) {
  const t = useTranslations('glossaryPage');
  const feedback = useFeedback();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<GlossaryCategory | 'all'>('all');

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((entry) => {
      if (cat !== 'all' && entry.category !== cat) return false;
      if (!q) return true;
      return (
        entry.term.en.toLowerCase().includes(q) ||
        entry.term.ta.toLowerCase().includes(q) ||
        entry.transliteration.toLowerCase().includes(q) ||
        entry.meaning.en.toLowerCase().includes(q) ||
        entry.meaning.ta.toLowerCase().includes(q)
      );
    });
  }, [query, cat]);

  return (
    <div className="space-y-10">
      {/* Search + Category Filter Bar */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            className="chola-bevel-sm w-full border border-line-strong bg-surface py-2.5 pr-4 pl-10 text-sm text-ink transition-colors outline-none placeholder:text-muted focus:border-gold"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setCat('all');
              feedback.play('tick');
            }}
            className={cn(
              'chola-bevel-sm cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors',
              cat === 'all'
                ? 'border-gold bg-gold/18 text-gold-bright'
                : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
            )}
          >
            {t('allCategories')}
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCat(c);
                feedback.play('tick');
              }}
              className={cn(
                'chola-bevel-sm cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors',
                cat === c
                  ? 'border-gold bg-gold/18 text-gold-bright'
                  : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
              )}
            >
              {t(`categories.${c}`)}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="border border-line bg-surface p-8 text-center text-ink-soft">
          {t('noMatch')}
        </p>
      ) : (
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col justify-between gap-4 border border-line bg-surface p-6 transition-colors hover:border-gold/55"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <dt className="font-display text-2xl leading-tight text-ink">
                    {pick(entry.term, locale)}
                  </dt>
                  <Badge tone="gold">{t(`categories.${entry.category}`)}</Badge>
                </div>
                <p className="font-tamil-serif text-xs text-gold-bright/85">
                  {locale === 'ta' ? entry.term.en : entry.term.ta} · {entry.transliteration}
                </p>
                <dd className="text-sm leading-relaxed text-ink-soft">
                  {pick(entry.meaning, locale)}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
