'use client';

import { findPlaces, localDay, type BirthPlace } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { Button, Segmented, Switch } from '@naazhi/ui';
import { MapPin, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { dateWords, timeWords } from '@/features/paper/words';
import { savedCity } from '@/features/today/selection';
import { useFeedback } from '@/lib/settings/use-feedback';
import { checkTime, clockParts, placeOf, type Birth } from './birth';

type Field = 'date' | 'time' | 'place';
type Problem = { field: Field; key: 'date' | 'future' | 'year' | 'time' | 'place' | 'skipped' };

const digits = (value: string, most: number) => value.replace(/\D/g, '').slice(0, most);
const two = (n: number) => String(n).padStart(2, '0');

/** Towns as they are typed, in Tamil or English. The list pushes the page down, never over it. */
function PlaceField({
  locale,
  value,
  invalid,
  onChange,
}: {
  locale: Locale;
  value: string | null;
  invalid: boolean;
  onChange: (id: string | null) => void;
}) {
  const t = useTranslations('birth');
  const id = useId();
  const named = value ? pick(placeOf(value).name, locale).replace(/ \(.*\)/, '') : '';
  const [text, setText] = useState(named);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const found = useMemo(() => findPlaces(text === named ? '' : text), [named, text]);

  const choose = (p: BirthPlace) => {
    onChange(p.id);
    setText(pick(p.name, locale));
    setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      setAt(
        (i) => (i + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % Math.max(1, found.length),
      );
    } else if (e.key === 'Enter' && open && found[at]) {
      e.preventDefault();
      choose(found[at]);
    } else if (e.key === 'Escape' && open) {
      e.stopPropagation();
      setOpen(false);
    }
  };
  return (
    <div className="bl-place">
      <MapPin className="size-5" aria-hidden />
      <input
        id={`${id}i`}
        type="text"
        role="combobox"
        aria-label={t('place')}
        aria-expanded={open}
        aria-controls={`${id}l`}
        aria-autocomplete="list"
        aria-activedescendant={open && found[at] ? `${id}${found[at].id}` : undefined}
        aria-invalid={invalid || undefined}
        autoComplete="off"
        enterKeyHint="done"
        placeholder={t('placePlaceholder')}
        value={text}
        onFocus={(e) => {
          e.target.select();
          setAt(0);
          setOpen(true);
        }}
        onBlur={() => {
          // One clear match is taken as meant, so typing "salem" and moving on is enough.
          if (!value && found.length === 1) choose(found[0]!);
          setOpen(false);
        }}
        onChange={(e) => {
          setText(e.target.value);
          setAt(0);
          setOpen(true);
          onChange(null);
        }}
        onKeyDown={onKey}
      />
      {open && (
        <ul id={`${id}l`} role="listbox" aria-label={t('place')}>
          {found.map((p, i) => (
            <li
              key={p.id}
              id={`${id}${p.id}`}
              role="option"
              aria-selected={i === at}
              // Before the field loses focus, so the tap is never lost to a closing list.
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(p)}
            >
              <b>{pick(p.name, locale)}</b>
              <small>{pick(p.within, locale)}</small>
            </li>
          ))}
          {found.length === 0 && <li className="bl-none">{t('noPlace')}</li>}
        </ul>
      )}
    </div>
  );
}

/** The four things a chart needs, asked the way people say them. */
export function BirthForm({
  from,
  locale,
  title,
  done,
  onDone,
  onCancel,
}: {
  from: Birth | null;
  locale: Locale;
  /** What the form and its button are called, where they stand for something else than a chart. */
  title?: string;
  done?: string;
  onDone: (birth: Birth) => void;
  onCancel: () => void;
}) {
  const t = useTranslations('birth');
  const feedback = useFeedback();
  const was = from ? clockParts(from.time) : null;
  const [name, setName] = useState(from?.name ?? '');
  const [d, setD] = useState(from ? String(Number(from.day.slice(8))) : '');
  const [m, setM] = useState(from ? String(Number(from.day.slice(5, 7))) : '');
  const [y, setY] = useState(from ? from.day.slice(0, 4) : '');
  const [h, setH] = useState(was && from!.timeKnown ? String(was.hour) : '');
  const [min, setMin] = useState(was && from!.timeKnown ? two(was.minute) : '');
  const [half, setHalf] = useState<'am' | 'pm'>(was?.pm ? 'pm' : 'am');
  const [known, setKnown] = useState(from?.timeKnown ?? true);
  const [placeId, setPlaceId] = useState<string | null>(from?.placeId ?? savedCity().id);
  const [fold, setFold] = useState<Birth['fold']>(from?.fold);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [twice, setTwice] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const month = useRef<HTMLSelectElement>(null);
  const year = useRef<HTMLInputElement>(null);
  const hour = useRef<HTMLInputElement>(null);
  const minute = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => first.current?.focus({ preventScroll: true }), []);

  const day = y.length === 4 && m && d ? `${y}-${two(Number(m))}-${two(Number(d))}` : '';
  const hours = Number(h);
  const minutes = min === '' ? 0 : Number(min);
  const time = known
    ? h && hours >= 1 && hours <= 12 && minutes <= 59
      ? `${two((hours % 12) + (half === 'pm' ? 12 : 0))}:${two(minutes)}`
      : ''
    : '12:00';
  const real =
    day !== '' &&
    !Number.isNaN(Date.parse(`${day}T00:00Z`)) &&
    new Date(`${day}T00:00Z`).toISOString().startsWith(day);

  const check = (): Problem | null => {
    if (!real) return { field: 'date', key: 'date' };
    if (Number(y) < 1900) return { field: 'date', key: 'year' };
    if (!time) return { field: 'time', key: 'time' };
    if (!placeId) return { field: 'place', key: 'place' };
    if (day > localDay(new Date(), placeOf(placeId).timeZone))
      return { field: 'date', key: 'future' };
    return null;
  };
  const submit = () => {
    const wrong = check();
    setProblem(wrong);
    if (wrong) {
      feedback.play('error');
      if (wrong.field === 'date') first.current?.focus();
      if (wrong.field === 'time') hour.current?.focus();
      return;
    }
    const shown = checkTime({ day, time, placeId: placeId! });
    if (shown === 'nonexistent') {
      setProblem({ field: 'time', key: 'skipped' });
      return;
    }
    if (shown === 'ambiguous' && !fold && !twice) {
      setTwice(true);
      return;
    }
    onDone({
      id: from?.id && from.name === name.trim() ? from.id : null,
      name: name.trim(),
      day,
      time,
      timeKnown: known,
      placeId: placeId!,
      ...(shown === 'ambiguous' ? { fold: fold ?? 'earlier' } : {}),
    });
  };
  const wrong = (field: Field) => problem?.field === field;
  const say = (field: Field) =>
    wrong(field) && (
      <p className="bl-wrong" role="alert">
        {t(`errors.${problem!.key}`)}
      </p>
    );

  return (
    <form
      className="bl-form"
      noValidate
      aria-labelledby={`${id}t`}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
    >
      <div className="bl-form-head">
        <h2 id={`${id}t`}>{title ?? t('formTitle')}</h2>
        <button type="button" aria-label={t('cancel')} onClick={onCancel}>
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <fieldset className="bl-date" data-wrong={wrong('date') || undefined}>
        <legend>{t('date')}</legend>
        <label>
          <input
            ref={first}
            inputMode="numeric"
            autoComplete="bday-day"
            placeholder="14"
            value={d}
            onChange={(e) => {
              const v = digits(e.target.value, 2);
              setD(v);
              setProblem(null);
              if (v.length === 2 || Number(v) > 3) month.current?.focus();
            }}
          />
          <small>{t('day')}</small>
        </label>
        <label>
          <select
            ref={month}
            autoComplete="bday-month"
            value={m}
            data-empty={!m || undefined}
            onChange={(e) => {
              setM(e.target.value);
              setProblem(null);
              if (!y) year.current?.focus();
            }}
          >
            <option value="" disabled>
              {t('month')}
            </option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {dateWords(`2001-${two(i + 1)}-01`, locale, { month: 'long' })}
              </option>
            ))}
          </select>
          <small>{t('month')}</small>
        </label>
        <label>
          <input
            ref={year}
            inputMode="numeric"
            autoComplete="bday-year"
            placeholder="1996"
            value={y}
            onChange={(e) => {
              const v = digits(e.target.value, 4);
              setY(v);
              setProblem(null);
              if (v.length === 4 && known) hour.current?.focus();
            }}
          />
          <small>{t('year')}</small>
        </label>
        {say('date')}
      </fieldset>

      <fieldset className="bl-time" data-wrong={wrong('time') || undefined}>
        <legend>{t('time')}</legend>
        {known && (
          <>
            <div className="bl-clock">
              <input
                ref={hour}
                inputMode="numeric"
                aria-label={t('hour')}
                placeholder="7"
                value={h}
                onChange={(e) => {
                  const v = digits(e.target.value, 2);
                  setH(v);
                  setProblem(null);
                  if (v.length === 2 || Number(v) > 1) minute.current?.focus();
                }}
              />
              <b aria-hidden>:</b>
              <input
                ref={minute}
                inputMode="numeric"
                aria-label={t('minute')}
                placeholder="30"
                value={min}
                onChange={(e) => {
                  setMin(digits(e.target.value, 2));
                  setProblem(null);
                }}
              />
              <Segmented
                label={t('time')}
                value={half}
                options={[
                  { value: 'am', label: t('am') },
                  { value: 'pm', label: t('pm') },
                ]}
                onChange={(v) => {
                  feedback.play('toggle');
                  setHalf(v);
                }}
              />
            </div>
            {time && locale === 'ta' && (
              <p className="bl-heard" aria-live="polite">
                {timeWords(new Date(`2001-01-01T${time}:00Z`), 'UTC', locale)}
              </p>
            )}
          </>
        )}
        {say('time')}
        <Switch
          label={t('unknownTime')}
          description={known ? undefined : t('unknownHint')}
          checked={!known}
          onCheckedChange={(v) => {
            feedback.play('toggle');
            setKnown(!v);
            setProblem(null);
          }}
        />
      </fieldset>

      <fieldset data-wrong={wrong('place') || undefined}>
        <legend>{t('place')}</legend>
        <PlaceField
          locale={locale}
          value={placeId}
          invalid={wrong('place')}
          onChange={(next) => {
            setPlaceId(next);
            setProblem(null);
          }}
        />
        {say('place')}
      </fieldset>

      <fieldset>
        <legend>
          {t('name')} <i>{t('optional')}</i>
        </legend>
        <input
          type="text"
          className="bl-name"
          aria-label={t('name')}
          autoComplete="off"
          maxLength={40}
          placeholder={t('namePlaceholder')}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </fieldset>

      {twice && (
        <div className="bl-twice" role="alert">
          <p>{t('twice')}</p>
          <Segmented
            label={t('twice')}
            value={fold ?? 'earlier'}
            options={[
              { value: 'earlier', label: t('first') },
              { value: 'later', label: t('second') },
            ]}
            onChange={setFold}
          />
        </div>
      )}

      <Button type="submit" size="lg" className="bl-done">
        {done ?? t('done')}
      </Button>
    </form>
  );
}
