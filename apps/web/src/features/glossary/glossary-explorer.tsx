'use client';

import { GLOSSARY_TERMS, type GlossaryCategory } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import './glossary.css';

const CATEGORIES: readonly GlossaryCategory[] = ['time', 'sky', 'chart', 'tradition'];

/** The letter a word is filed under: கா and கி both stand under க. */
const letterOf = (word: string) => word.trim().toUpperCase().charAt(0) || '#';

/** A dictionary written on leaves: a letter in the margin, and the words that begin with it. */
export function GlossaryExplorer({ locale }: { locale: Locale }) {
  const t = useTranslations('glossaryPage');
  const feedback = useFeedback();
  const other: Locale = locale === 'ta' ? 'en' : 'ta';
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<GlossaryCategory | 'all'>('all');

  const letters = useMemo(() => {
    const q = query.trim().toLowerCase();
    const words = GLOSSARY_TERMS.filter(
      (w) =>
        (kind === 'all' || w.category === kind) &&
        (!q ||
          [w.term.en, w.term.ta, w.transliteration, w.meaning[locale]].some((s) =>
            s.toLowerCase().includes(q),
          )),
    ).sort((a, b) => a.term[locale].localeCompare(b.term[locale], locale));
    const filed = new Map<string, typeof words>();
    for (const w of words) {
      const letter = letterOf(w.term[locale]);
      filed.set(letter, [...(filed.get(letter) ?? []), w]);
    }
    return [...filed];
  }, [kind, locale, query]);

  return (
    <div className="nz-words">
      <div className="nz-words-find">
        <label>
          <Search className="size-5" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
          />
          {query && (
            <button type="button" aria-label={t('clear')} onClick={() => setQuery('')}>
              <X className="size-5" aria-hidden />
            </button>
          )}
        </label>
        <div className="nz-words-kinds">
          {(['all', ...CATEGORIES] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => {
                feedback.play('tick');
                setKind(k);
              }}
            >
              {k === 'all' ? t('allCategories') : t(`categories.${k}`)}
            </button>
          ))}
        </div>
        {letters.length > 3 && (
          <nav aria-label={t('letters')} className="nz-words-letters">
            {letters.map(([letter]) => (
              <a key={letter} href={`#letter-${letter}`}>
                {letter}
              </a>
            ))}
          </nav>
        )}
      </div>

      {letters.length === 0 && (
        <div className="nz-words-none">
          <p>{t('noMatch')}</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setKind('all');
            }}
          >
            {t('reset')}
          </button>
        </div>
      )}
      {letters.map(([letter, words]) => (
        <section key={letter} id={`letter-${letter}`}>
          <h2 aria-hidden>{letter}</h2>
          <dl>
            {words.map((w) => (
              <div key={w.id}>
                <dt>
                  {pick(w.term, locale)} <span lang={other}>{pick(w.term, other)}</span>
                </dt>
                <dd>
                  {pick(w.meaning, locale)}{' '}
                  {w.href && (
                    <Link href={w.href} aria-label={`${t('more')}: ${pick(w.term, locale)}`}>
                      {t('more')}
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
