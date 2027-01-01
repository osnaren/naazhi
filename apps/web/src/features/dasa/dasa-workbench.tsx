'use client';

import {
  dasaBalanceAtBirth,
  datedVimshottari,
  datedVimshottariFromBalance,
  VIMSHOTTARI_DASA,
  type GrahaId,
  type NakshatraId,
} from '@naazhi/core';
import type { Locale } from '@naazhi/i18n';
import { Button, Segmented } from '@naazhi/ui';
import { Copy, Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { showToast } from '@/components/ui/olai-toast';
import { useBirth, useNatal } from '@/features/birth/birth';
import { BirthLeaf } from '@/features/birth/birth-leaf';
import { useNow } from '@/features/paper/use-now';
import { dateWords } from '@/features/paper/words';
import { Link } from '@/i18n/navigation';
import type { GrahaCard } from '@/lib/content/graha-cards';
import { useSettings, type DasaYearPreference } from '@/lib/settings/store';
import { useFeedback } from '@/lib/settings/use-feedback';
import { Life } from './life';
import { DASA_YEARS, relationBetween, runningAt } from './periods';
import '@/features/tools/workbenches.css';
import './dasa.css';

type From = 'leaf' | 'balance' | 'star';
const DEGREES_IN_STAR = 40 / 3;

/** Which dasa a life is in now, and every turn of its 120 years. */
export function DasaWorkbench({
  locale,
  grahas,
  stars,
}: {
  locale: Locale;
  grahas: readonly GrahaCard[];
  stars: readonly { readonly id: NakshatraId; readonly name: string }[];
}) {
  const t = useTranslations('dasaPage');
  const feedback = useFeedback();
  const names = useMemo(() => new Map(grahas.map((g) => [g.id, g.name])), [grahas]);
  const name = (id: GrahaId) => names.get(id) ?? id;
  const now = useNow();
  const { birth } = useBirth();
  const natal = useNatal(birth);

  const preferred = useSettings((s) => s.dasaYear);
  const [yearRule, setYearRule] = useState<DasaYearPreference | null>(null);
  const rule = yearRule ?? preferred;
  const [from, setFrom] = useState<From>('leaf');
  const [balance, setBalance] = useState({ lord: 'guru' as GrahaId, y: 8, m: 4, d: 15 });
  const [star, setStar] = useState({ index: 3, pada: 1 });

  const full = VIMSHOTTARI_DASA.find((x) => x.graha === balance.lord)!.years;

  const life = useMemo(() => {
    if (!birth || !natal) return null;
    const year = DASA_YEARS[rule];
    const day = new Date(`${birth.day}T00:00:00Z`);
    if (from === 'balance') {
      const left = Math.min(full, balance.y + balance.m / 12 + balance.d / 360);
      return {
        born: day,
        left: { lord: balance.lord, years: balance.y, months: balance.m, days: balance.d },
        periods: datedVimshottariFromBalance(day, balance.lord, left, year).periods,
      };
    }
    // A star and a padam say where the Moon was to within a quarter of a star: take its middle.
    const moon =
      from === 'star'
        ? (star.index + (star.pada - 0.5) / 4) * DEGREES_IN_STAR
        : natal.chart.planets.find((p) => p.graha === 'chandran')!.longitude;
    const born = from === 'star' ? day : natal.instant;
    return {
      born,
      left: dasaBalanceAtBirth(moon),
      periods: datedVimshottari(born, moon, year).periods,
    };
  }, [balance, birth, from, full, natal, rule, star]);

  if (!life)
    return (
      <div className="tb" aria-busy>
        <BirthLeaf />
        <div className="min-h-[70svh]" />
      </div>
    );

  const running = runningAt(life.periods, Math.max(now, +life.born));
  const day = (d: Date, short = false) =>
    dateWords(d.toISOString().slice(0, 10), locale, {
      day: 'numeric',
      month: short ? 'short' : 'long',
      year: 'numeric',
    });
  const span = (y: number, m: number, d: number) =>
    t('span', { y, m, d }).replace(/\s+/g, ' ').trim();

  const copy = async () => {
    const lines = [
      t('title'),
      t('birthBalance', {
        name: name(life.left.lord),
        span: span(life.left.years, life.left.months, life.left.days),
      }),
      ...life.periods.flatMap((p) => [
        '',
        `${t('mahaOf', { name: name(p.lord) })}: ${day(p.start)} – ${day(p.end)}`,
        ...p.bhukti
          .filter((b) => +b.end > +life.born)
          .map((b) => `  ${name(b.lord)}: ${day(b.start)} – ${day(b.end)}`),
      ]),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      feedback.play('success');
      showToast(t('copied'));
    } catch {
      feedback.play('error');
    }
  };

  const number = (key: 'y' | 'm' | 'd', label: string, most: number) => (
    <label className="tb-field">
      <span>{label}</span>
      <select
        value={Math.min(balance[key], most)}
        onChange={(e) => setBalance((b) => ({ ...b, [key]: Number(e.target.value) }))}
      >
        {Array.from({ length: most + 1 }, (_, n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="tb">
      <div className="tb-hero" data-long>
        <div className="tb-who">
          <BirthLeaf onWritten={() => setFrom('leaf')} />
        </div>

        {running ? (
          <section key={+running.antharam.start} className="ds-now tb-in">
            <dl className="tb-says">
              {(
                [
                  ['maha', running.maha],
                  ['bhukti', running.bhukti],
                  ['antharam', running.antharam],
                ] as const
              ).map(([level, p]) => (
                <div key={level}>
                  <dt>{t(level)}</dt>
                  <dd>
                    <Link href={`/grahas/${p.lord}`}>{name(p.lord)}</Link>
                    <small>{t('until', { date: day(p.end, true) })}</small>
                  </dd>
                </div>
              ))}
            </dl>
            {running.maha.lord !== running.bhukti.lord && (
              <p className="tb-note">
                {t('relation', {
                  a: name(running.maha.lord),
                  b: name(running.bhukti.lord),
                  how: t(`relations.${relationBetween(running.maha.lord, running.bhukti.lord)}`),
                })}
              </p>
            )}
            <p className="tb-note">
              {t('birthBalance', {
                name: name(life.left.lord),
                span: span(life.left.years, life.left.months, life.left.days),
              })}
            </p>
          </section>
        ) : (
          <p className="tb-strong">{t('past')}</p>
        )}

        <section className="tb-drawn ds-life">
          <div>
            <h2 className="tb-h">{t('lifeTitle')}</h2>
            <p className="tb-note">{t('lifeHint')}</p>
          </div>
          <Life
            key={`${+life.born}${rule}${from}${life.left.lord}`}
            born={+life.born}
            periods={life.periods}
            now={now}
            names={names}
            locale={locale}
          />
        </section>

        <div className="ds-ways">
          <details className="tb-fold">
            <summary>{t('otherWays')}</summary>
            <div>
              <Segmented<From>
                label={t('from')}
                value={from}
                options={[
                  { value: 'leaf', label: t('fromLeaf') },
                  { value: 'balance', label: t('fromBalance') },
                  { value: 'star', label: t('fromStar') },
                ]}
                onChange={(v) => {
                  feedback.play('tick');
                  setFrom(v);
                }}
              />
              {from === 'balance' && (
                <div className="ds-fields">
                  <label className="tb-field ds-wide">
                    <span>{t('firstDasa')}</span>
                    <select
                      value={balance.lord}
                      onChange={(e) =>
                        setBalance((b) => ({ ...b, lord: e.target.value as GrahaId }))
                      }
                    >
                      {VIMSHOTTARI_DASA.map((d) => (
                        <option key={d.graha} value={d.graha}>
                          {name(d.graha)}
                        </option>
                      ))}
                    </select>
                  </label>
                  {number('y', t('bYears'), full)}
                  {number('m', t('bMonths'), 11)}
                  {number('d', t('bDays'), 29)}
                </div>
              )}
              {from === 'star' && (
                <div className="ds-fields">
                  <label className="tb-field ds-wide">
                    <span>{t('star')}</span>
                    <select
                      value={star.index}
                      onChange={(e) => setStar((s) => ({ ...s, index: Number(e.target.value) }))}
                    >
                      {stars.map((s, i) => (
                        <option key={s.id} value={i}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="tb-field">
                    <span>{t('padam')}</span>
                    <select
                      value={star.pada}
                      onChange={(e) => setStar((s) => ({ ...s, pada: Number(e.target.value) }))}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              {from !== 'leaf' && <p className="tb-note !mt-0">{t('usesDay')}</p>}
              <label className="tb-field">
                <span>{t('yearRule')}</span>
                <select
                  value={rule}
                  onChange={(e) => setYearRule(e.target.value as DasaYearPreference)}
                >
                  {(Object.keys(DASA_YEARS) as DasaYearPreference[]).map((id) => (
                    <option key={id} value={id}>
                      {t(`yearRules.${id}`)}
                    </option>
                  ))}
                </select>
              </label>
              <p className="tb-note !mt-0">{t('yearHint')}</p>
            </div>
          </details>
          <div className="tb-acts mt-4">
            <Button variant="outline" icon={<Copy className="size-5" aria-hidden />} onClick={copy}>
              {t('copy')}
            </Button>
            <Button
              variant="outline"
              icon={<Printer className="size-5" aria-hidden />}
              onClick={() => window.print()}
            >
              {t('print')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
