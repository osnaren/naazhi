'use client';

import { useAmbientScene } from '@naazhi/audio/react';
import { pick } from '@naazhi/i18n';
import {
  analyzeName,
  birthNumber,
  destinyNumber,
  hasTamil,
  isValidDate,
  numerologySystems,
  type DateReading,
  type NameReading,
} from '@naazhi/numerology';
import { useCosmos } from '@naazhi/three';
import { Button, Card, Segmented } from '@naazhi/ui';
import { Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';
import { LetterBreakdown } from './letter-breakdown';
import { LetterTable } from './letter-table';
import { NameHistory } from './name-history';
import { ResultPanel } from './result-panel';
import { useNameHistory } from './use-history';

interface Revealed {
  reading: NameReading;
  displayName: string;
  birth: DateReading | null;
  destiny: DateReading | null;
  runId: number;
}

function parseDate(value: string) {
  const [y, m, d] = value.split('-').map(Number);
  const date = { year: y ?? NaN, month: m ?? NaN, day: d ?? NaN };
  return isValidDate(date) ? date : null;
}

const capitalize = (s: string) => s.replace(/\b\p{L}/gu, (c) => c.toUpperCase());

/**
 * The name numerology tool. Everything runs in the browser; names never leave the device.
 * The URL keeps the name and system so a result can be shared or bookmarked.
 */
export function NumerologyTool() {
  const t = useTranslations('numerology');
  const locale = useLocale();
  const feedback = useFeedback();
  const addHistory = useNameHistory((s) => s.add);
  useAmbientScene('focus');

  const [name, setName] = useState('');
  const [spelling, setSpelling] = useState('');
  const [date, setDate] = useState('');
  const [systemId, setSystemId] = useState<string>(numerologySystems.defaultItem.id);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Revealed | null>(null);
  const [done, setDone] = useState(false);
  const runCounter = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);

  const system = numerologySystems.get(systemId);
  const isTamil = hasTamil(name);

  // Tamil input shows its English reading, which the person can correct before counting.
  const changeName = (value: string) => {
    setName(value);
    if (hasTamil(value)) setSpelling(capitalize(analyzeName(value).normalized.toLowerCase()));
  };

  const reveal = useCallback(
    (input: { name: string; spelling?: string; date: string; system: string }) => {
      const source = input.spelling && hasTamil(input.name) ? input.spelling : input.name;
      const reading = analyzeName(source, { system: input.system });
      if (reading.root === null) {
        setError(t('emptyName'));
        feedback.play('error');
        return;
      }
      let birth: DateReading | null = null;
      let destiny: DateReading | null = null;
      if (input.date) {
        const parsed = parseDate(input.date);
        if (!parsed) {
          setError(t('invalidDate'));
          feedback.play('error');
          return;
        }
        birth = birthNumber(parsed);
        destiny = destinyNumber(parsed, { system: input.system });
      }
      setError(null);
      setDone(false);
      runCounter.current += 1;
      const displayName = input.name.trim();
      setRevealed({ reading, displayName, birth, destiny, runId: runCounter.current });
      addHistory({
        name: displayName,
        system: input.system,
        root: reading.root,
        total: reading.total,
      });
      feedback.play('reveal');

      const params = new URLSearchParams({ name: displayName, system: input.system });
      if (input.spelling && hasTamil(input.name)) params.set('as', input.spelling);
      window.history.replaceState(null, '', `${window.location.pathname}?${params}`);

      const cosmos = useCosmos.getState();
      cosmos.setFocus(null);
      cosmos.setShot('close');
      requestAnimationFrame(() =>
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      );
    },
    [addHistory, feedback, t],
  );

  // Open a shared link: /numerology?name=Murugan&system=chaldean
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get('name');
    if (!shared) return;
    const sys = params.get('system');
    const nextSystem = sys && numerologySystems.has(sys) ? sys : numerologySystems.defaultItem.id;
    const as = params.get('as') ?? undefined;
    // Syncing from the URL, an external source, once on load.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(shared);
    setSystemId(nextSystem);
    if (as) setSpelling(as);
    else if (hasTamil(shared))
      setSpelling(capitalize(analyzeName(shared).normalized.toLowerCase()));
    reveal({ name: shared, spelling: as, date: '', system: nextSystem });
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onComplete = useCallback(() => {
    setDone(true);
    if (revealed?.reading.graha) {
      useCosmos.getState().setFocus(revealed.reading.graha);
      feedback.play('success');
    }
  }, [revealed, feedback]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    reveal({ name, spelling, date, system: systemId });
  };

  const usedLetters = useMemo(
    () =>
      new Set(revealed?.reading.letters.filter((l) => l.value !== null).map((l) => l.char) ?? []),
    [revealed],
  );

  const shareUrl =
    typeof window === 'undefined'
      ? ''
      : `${window.location.origin}${window.location.pathname}${window.location.search}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-8">
        <form onSubmit={onSubmit} noValidate>
          <Card className="space-y-6 bg-surface-strong">
            <label className="block space-y-3">
              <span className="text-xs tracking-[0.22em] text-muted uppercase">
                {t('nameLabel')}
              </span>
              <input
                value={name}
                onChange={(e) => changeName(e.target.value)}
                placeholder={t('namePlaceholder')}
                autoComplete="name"
                autoCapitalize="words"
                spellCheck={false}
                maxLength={80}
                aria-invalid={error === t('emptyName')}
                className="w-full border-b border-line-strong bg-transparent pb-3 font-display text-3xl text-ink placeholder:text-muted/60 focus:border-gold focus:outline-none sm:text-4xl"
              />
            </label>

            {isTamil && (
              <div className="space-y-2 rounded-2xl border border-gold/30 bg-gold/5 p-4">
                <label className="block space-y-2">
                  <span className="text-sm text-ink">{t('readAs')}</span>
                  <input
                    value={spelling}
                    onChange={(e) => setSpelling(e.target.value)}
                    lang="en"
                    className="w-full rounded-xl border border-line bg-bg/50 px-4 py-2 font-display text-xl text-gold focus:border-gold focus:outline-none"
                  />
                </label>
                <p className="text-xs leading-relaxed text-muted">{t('readAsHint')}</p>
              </div>
            )}

            <div className="flex flex-wrap items-end gap-6">
              <label className="space-y-2">
                <span className="block text-xs tracking-[0.22em] text-muted uppercase">
                  {t('dateLabel')}
                </span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="rounded-xl border border-line bg-bg/40 px-4 py-2.5 text-ink [color-scheme:inherit] focus:border-gold focus:outline-none"
                />
              </label>
              <div className="space-y-2">
                <span className="block text-xs tracking-[0.22em] text-muted uppercase">
                  {t('systemLabel')}
                </span>
                <Segmented
                  label={t('systemLabel')}
                  value={systemId}
                  options={numerologySystems.all.map((s) => ({
                    value: s.id,
                    label: pick(s.name, locale),
                    description: pick(s.description, locale),
                  }))}
                  onChange={(v) => {
                    feedback.play('toggle');
                    setSystemId(v);
                    if (revealed) reveal({ name, spelling, date, system: v });
                  }}
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-kungumam">
                {error}
              </p>
            )}

            <Button type="submit" size="lg" icon={<Sparkles className="size-4" aria-hidden />}>
              {t('submit')}
            </Button>
          </Card>
        </form>

        <div ref={resultRef} className="scroll-mt-28 space-y-8" aria-live="polite">
          {revealed && (
            <>
              <Card className="bg-surface-strong">
                <LetterBreakdown
                  reading={revealed.reading}
                  runId={revealed.runId}
                  onComplete={onComplete}
                />
              </Card>
              {done && (
                <ResultPanel
                  reading={revealed.reading}
                  displayName={revealed.displayName}
                  birth={revealed.birth}
                  destiny={revealed.destiny}
                  shareUrl={shareUrl}
                />
              )}
            </>
          )}
        </div>
        <p className="text-xs leading-relaxed text-muted">{t('note')}</p>
      </div>

      <aside className="space-y-8">
        <Card className="bg-surface">
          <NameHistory
            onPick={(e) => {
              setName(e.name);
              setSystemId(e.system);
              reveal({ name: e.name, date: '', system: e.system });
            }}
          />
        </Card>
        <Card className="space-y-6 bg-surface">
          <h2 className="text-xs tracking-[0.22em] text-muted uppercase">{t('systemsTitle')}</h2>
          <LetterTable system={system} used={usedLetters} />
        </Card>
      </aside>
    </div>
  );
}
