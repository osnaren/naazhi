'use client';
import { takeName } from './handoff';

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
import { Button, DateKolam, Segmented } from '@naazhi/ui';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Planet } from '@/components/stage/planet';
import type { GrahaCard } from '@/lib/content/graha-cards';
import type { NumberCard } from '@/lib/content/number-cards';
import { useFeedback } from '@/lib/settings/use-feedback';
import { DateParts, dayOf, type Parts } from '@/features/birth/date-parts';
import { Counting } from './counting';
import { LetterTable } from './letter-table';
import { NameHistory } from './name-history';
import { Reading } from './reading';
import { useFormatNumber } from './use-format-number';
import { useNameHistory } from './use-history';
import './name.css';

interface Revealed {
  shareUrl: string;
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
const isNarrow = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches;

/**
 * A name, counted. The form stands beside a kolam drawn from the name itself; after a reveal the
 * letters are counted out one by one and the ruling graha rises in the middle. On a phone the form
 * folds away then. Everything runs in the browser; names never leave the device.
 */
export function NumerologyTool({
  grahas,
  numbers,
}: {
  grahas: GrahaCard[];
  numbers: NumberCard[];
}) {
  const t = useTranslations('numerology');
  const locale = useLocale();
  const feedback = useFeedback();
  const fmt = useFormatNumber();
  const addHistory = useNameHistory((s) => s.add);
  useAmbientScene('focus');

  const [name, setName] = useState('');
  const [spelling, setSpelling] = useState('');
  const [born, setBorn] = useState<Parts>({ d: '', m: '', y: '' });
  // Half a date is a mistake to point out; no date at all is fine.
  const date = dayOf(born) ?? (born.d || born.m || born.y ? 'unfinished' : '');
  const [systemId, setSystemId] = useState<string>(numerologySystems.defaultItem.id);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Revealed | null>(null);
  const [done, setDone] = useState(false);
  const [folded, setFolded] = useState(false);
  const runCounter = useRef(0);
  const toolRef = useRef<HTMLDivElement>(null);

  const system = numerologySystems.get(systemId);
  const isTamil = hasTamil(name);

  // A live preview while typing, so the dial answers every keystroke.
  const live = useMemo(() => {
    const source = spelling && isTamil ? spelling : name;
    if (!source.trim()) return null;
    const r = analyzeName(source, { system: systemId });
    return r.root === null ? null : r;
  }, [name, spelling, isTamil, systemId]);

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
      const params = new URLSearchParams({ name: displayName, system: input.system });
      if (input.spelling && hasTamil(input.name)) params.set('as', input.spelling);
      const shareUrl = window.location.origin + window.location.pathname + '#' + params;
      setRevealed({ shareUrl, reading, displayName, birth, destiny, runId: runCounter.current });
      addHistory({
        name: displayName,
        system: input.system,
        root: reading.root,
        total: reading.total,
      });
      feedback.play('reveal');

      if (isNarrow()) {
        setFolded(true);
        requestAnimationFrame(() =>
          toolRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        );
      }
    },
    [addHistory, feedback, t],
  );

  // New shares use fragments. Keep reading existing query-string links.
  useEffect(() => {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    const params = fragment.has('name') ? fragment : new URLSearchParams(window.location.search);
    const shared = params.get('name') ?? takeName();
    if (!shared) return;
    window.history.replaceState(null, '', window.location.pathname);
    if (shared.length > 80) return;
    const sys = params.get('system');
    const nextSystem = sys && numerologySystems.has(sys) ? sys : numerologySystems.defaultItem.id;
    const spellingParam = params.get('as');
    const as = spellingParam && spellingParam.length <= 80 ? spellingParam : undefined;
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
    feedback.play('success');
  }, [feedback]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    reveal({ name, spelling, date, system: systemId });
  };

  const usedLetters = useMemo(
    () =>
      new Set(revealed?.reading.letters.filter((l) => l.value !== null).map((l) => l.char) ?? []),
    [revealed],
  );
  const resultGraha =
    done && revealed?.reading.graha ? grahas.find((g) => g.id === revealed.reading.graha) : null;
  const shownName = (folded && revealed ? revealed.displayName : name).trim();

  return (
    <div className="nz-name" data-folded={folded || undefined}>
      <div ref={toolRef} className="nz-name-tool">
        <div className="nz-name-ask">
          {folded ? (
            <button type="button" onClick={() => setFolded(false)} className="nz-name-folded">
              <strong>{revealed?.displayName}</strong>
              <span>{t('edit')}</span>
            </button>
          ) : (
            <>
              <h1 className="nz-title font-display">{t('title')}</h1>
              {!revealed && <p className="nz-name-lead">{t('lead')}</p>}
              <form onSubmit={onSubmit} noValidate>
                <label className="nz-field nz-field-name">
                  <span>{t('nameLabel')}</span>
                  <input
                    value={name}
                    onChange={(e) => changeName(e.target.value)}
                    placeholder={t('namePlaceholder')}
                    autoComplete="name"
                    autoCapitalize="words"
                    spellCheck={false}
                    maxLength={80}
                    aria-invalid={error === t('emptyName')}
                  />
                </label>
                {isTamil && (
                  <label className="nz-field">
                    <span>{t('readAs')}</span>
                    <input
                      value={spelling}
                      onChange={(e) => setSpelling(e.target.value)}
                      lang="en"
                    />
                    <small>{t('readAsHint')}</small>
                  </label>
                )}
                <fieldset className="bl-date nz-name-born">
                  <legend>{t('dateLabel')}</legend>
                  <DateParts locale={locale} value={born} onChange={setBorn} />
                </fieldset>
                <div className="nz-field">
                  <span>{t('systemLabel')}</span>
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
                {error && (
                  <p role="alert" className="nz-name-error">
                    {error}
                  </p>
                )}
                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  {t('submit')}
                </Button>
              </form>
            </>
          )}
        </div>

        {/* The name as a kolam on the floor. It changes with every letter, and its planet rises
            out of the middle once the counting is done. */}
        <div className="nz-name-floor" style={{ ['--graha' as string]: resultGraha?.color }}>
          <div className="nz-name-kolam" data-risen={resultGraha ? true : undefined}>
            <DateKolam
              key={`kolam-${revealed?.runId ?? 0}`}
              date={shownName.toLowerCase() || 'naazhi'}
              context="numerology"
              rootNumber={revealed?.reading.root ?? live?.root ?? undefined}
              accents={Boolean(revealed)}
              motion={revealed ? 'draw' : 'none'}
              className={shownName ? undefined : 'opacity-45'}
            />
            {resultGraha ? (
              <Planet
                key={revealed!.runId}
                graha={resultGraha.id}
                label={resultGraha.english}
                revealKey={revealed!.runId}
                fill={0.86}
                interactive
                className="nz-name-planet"
              />
            ) : (
              live && <b aria-hidden>{fmt(live.root!)}</b>
            )}
          </div>
          {revealed && (
            <div aria-live="polite" className="nz-name-count">
              <Counting reading={revealed.reading} runId={revealed.runId} onComplete={onComplete} />
            </div>
          )}
        </div>
      </div>

      {revealed && done && (
        <Reading
          reading={revealed.reading}
          displayName={revealed.displayName}
          birth={revealed.birth}
          destiny={revealed.destiny}
          shareUrl={revealed.shareUrl}
          numbers={numbers}
          grahas={grahas}
        />
      )}

      <section className="nz-name-ways">
        <LetterTable system={system} used={usedLetters} />
        <NameHistory
          onPick={(e) => {
            setName(e.name);
            setSystemId(e.system);
            reveal({ name: e.name, date: '', system: e.system });
          }}
        />
      </section>
      <p className="nz-name-note">{t('note')}</p>
    </div>
  );
}
