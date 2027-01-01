'use client';

import { tamilNamingLetters, type NakshatraId, type Pada } from '@naazhi/core';
import type { Locale } from '@naazhi/i18n';
import { AdhishthanaRule, Button, Segmented } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { queueName } from '@/features/numerology/handoff';
import { useRouter } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import '@/features/tools/workbenches.css';

export interface NamingStar {
  readonly id: NakshatraId;
  readonly name: string;
}

/** 108 Nakshatra Padam Tamil naming syllables with seamless handoff to Name Numerology. */
export function NamingWorkbench({ stars }: { locale: Locale; stars: readonly NamingStar[] }) {
  const t = useTranslations('namingPage');
  const router = useRouter();
  const feedback = useFeedback();

  const [star, setStar] = useState<NakshatraId>('rohini');
  const [pada, setPada] = useState<Pada>(1);

  const selectedStar = stars.find((s) => s.id === star) ?? stars[0]!;
  const reading = useMemo(() => tamilNamingLetters(star, pada), [pada, star]);
  const allFour = useMemo(
    () => ([1, 2, 3, 4] as const).map((p) => tamilNamingLetters(star, p)),
    [star],
  );

  const openInNumerology = (syllable: string) => {
    feedback.play('reveal');
    queueName(syllable);
    router.push('/numerology');
  };

  return (
    <div className="space-y-12">
      <section className="wb-panel nz-panel">
        <div className="wb-grid">
          <label className="wb-field">
            <span>{t('star')}</span>
            <select
              value={star}
              onChange={(e) => {
                feedback.play('tick');
                setStar(e.target.value as NakshatraId);
              }}
            >
              {stars.map((s, idx) => (
                <option key={s.id} value={s.id}>
                  {idx + 1}. {s.name}
                </option>
              ))}
            </select>
          </label>

          <div className="wb-field">
            <span>{t('pada')}</span>
            <Segmented<string>
              label={t('pada')}
              value={String(pada)}
              onChange={(v) => {
                feedback.play('toggle');
                setPada(Number(v) as Pada);
              }}
              options={[1, 2, 3, 4].map((p) => ({ value: String(p), label: `${t('pada')} ${p}` }))}
            />
          </div>
        </div>
      </section>

      {/* Featured Selected Quarter */}
      <section className="nz-panel flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted">
            {selectedStar.name} · {t('pada')} {pada}
          </p>
          <div className="flex flex-wrap items-baseline gap-5">
            {reading.options.map((opt) => (
              <span key={opt.id} lang="ta" className="wb-syllable">
                {opt.letters}
              </span>
            ))}
          </div>
          <p className="text-sm text-ink-soft">
            {reading.sameSpelling ? t('sameSpelling') : t('diffSpelling')}
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={() => openInNumerology(reading.options[0]!.letters)}
        >
          {t('tryNumerology', { syllable: reading.options[0]!.letters })}
          <ArrowRight className="size-4" aria-hidden />
        </Button>
      </section>

      {/* All 4 Quarters Grid */}
      <section className="space-y-5">
        <AdhishthanaRule label={t('allQuarters', { star: selectedStar.name })} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {allFour.map((q) => (
            <button
              key={q.pada}
              type="button"
              className="nz-panel flex flex-col items-start gap-2 p-5 text-left"
              style={q.pada === pada ? { boxShadow: 'inset 0 0 0 2px var(--nz-gold)' } : undefined}
              onClick={() => {
                feedback.play('tick');
                setPada(q.pada);
              }}
            >
              <span className="text-xs font-semibold text-muted">
                {t('pada')} {q.pada}
              </span>
              <span lang="ta" className="font-display text-4xl text-gold-bright">
                {q.options[0]!.letters}
              </span>
              {!q.sameSpelling && (
                <span lang="ta" className="text-sm text-ink-soft">
                  / {q.options[1]!.letters}
                </span>
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
