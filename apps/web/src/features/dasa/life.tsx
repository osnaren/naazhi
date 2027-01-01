'use client';

import type { datedVimshottari, GrahaId } from '@naazhi/core';
import type { Locale } from '@naazhi/i18n';
import { GRAHA_WORLDS } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useState, type CSSProperties } from 'react';
import { dateWords } from '@/features/paper/words';
import { useFeedback } from '@/lib/settings/use-feedback';
import { runningAt } from './periods';

type Periods = ReturnType<typeof datedVimshottari>['periods'];
const YEAR = 365.25 * 86_400_000;
const dayOf = (d: Date) => d.toISOString().slice(0, 10);

/**
 * A life as nine grahas strung on one cord. The cord between two of them is as long as the years
 * the first one rules, it is lit as far as the life has come, and a lamp hangs at today.
 */
export function Life({
  born,
  periods,
  now,
  names,
  locale,
}: {
  born: number;
  periods: Periods;
  now: number;
  names: ReadonlyMap<GrahaId, string>;
  locale: Locale;
}) {
  const t = useTranslations('dasaPage');
  const feedback = useFeedback();
  const at = Math.max(now, born);
  const running = runningAt(periods, at);
  const [open, setOpen] = useState<number | null>(running?.mahaAt ?? null);
  const [part, setPart] = useState<number | null>(null);
  const age = (ms: number) => Math.max(0, Math.round((ms - born) / YEAR));
  const words = (d: Date) =>
    dateWords(dayOf(d), locale, { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <ol className="lf">
      {periods.map((p, i) => {
        // The first dasa was already under way at birth: only what was left of it was lived.
        const start = Math.max(born, +p.start);
        const years = (+p.end - start) / YEAR;
        const lived = Math.min(1, Math.max(0, (at - start) / (+p.end - start)));
        const isNow = running?.mahaAt === i;
        const isOpen = open === i;
        return (
          <li
            key={p.lord}
            className="lf-graha"
            data-open={isOpen || undefined}
            data-now={isNow || undefined}
            style={
              {
                '--years': years.toFixed(2),
                '--lived': lived.toFixed(4),
                '--graha': GRAHA_WORLDS[p.lord].accent,
              } as CSSProperties
            }
          >
            <i className="lf-cord" aria-hidden />
            <button
              type="button"
              className="lf-head"
              aria-expanded={isOpen}
              onClick={() => {
                feedback.play('veenaPluck', { pitch: i * 2 });
                setOpen(isOpen ? null : i);
                setPart(null);
              }}
            >
              {/* Decoration beside the written name; the file is already small. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/portraits/${p.lord}.webp`} alt="" width={56} height={56} />
              <span>
                <b>{names.get(p.lord)}</b>
                <small>
                  {i === 0
                    ? t('ageUpTo', { to: age(+p.end) })
                    : t('age', { from: age(start), to: age(+p.end) })}
                </small>
              </span>
              <span className="lf-years">
                {new Date(start).getUTCFullYear()} – {p.end.getUTCFullYear()}
              </span>
            </button>

            {isNow && !isOpen && (
              <p className="lf-here">
                <i aria-hidden />
                {now > born + YEAR
                  ? t('hereAge', { n: Math.floor((at - born) / YEAR) })
                  : t('here')}
              </p>
            )}

            {isOpen && (
              <ol className="lf-parts">
                {p.bhukti.map((b, bi) => {
                  if (+b.end <= born) return null;
                  const live = isNow && running!.bhuktiAt === bi;
                  const showing = part === bi;
                  return (
                    <li key={b.lord} data-now={live || undefined}>
                      <button
                        type="button"
                        aria-expanded={showing}
                        onClick={() => {
                          feedback.play('tick');
                          setPart(showing ? null : bi);
                        }}
                      >
                        <i style={{ background: GRAHA_WORLDS[b.lord].accent }} aria-hidden />
                        <b>{names.get(b.lord)}</b>
                        {live && <em>{t('here')}</em>}
                        <span>{t('until', { date: words(b.end) })}</span>
                      </button>
                      {showing && (
                        <ol>
                          {b.antharam.map((a, ai) =>
                            +a.end <= born ? null : (
                              <li
                                key={a.lord}
                                data-now={(live && running!.antharamAt === ai) || undefined}
                              >
                                <span>{names.get(a.lord)}</span>
                                <span>{t('until', { date: words(a.end) })}</span>
                              </li>
                            ),
                          )}
                        </ol>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </li>
        );
      })}
    </ol>
  );
}
