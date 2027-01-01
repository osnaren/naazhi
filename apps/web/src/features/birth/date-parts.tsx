'use client';

import type { Locale } from '@naazhi/i18n';
import { useTranslations } from 'next-intl';
import { useRef, type Ref } from 'react';
import { dateWords } from '@/features/paper/words';
import './birth.css';

export interface Parts {
  readonly d: string;
  readonly m: string;
  readonly y: string;
}

export const twoDigits = (n: number) => String(n).padStart(2, '0');
export const onlyDigits = (v: string, most: number) => v.replace(/\D/g, '').slice(0, most);

/** The date these parts name, or nothing while it is half written or is no real day. */
export function dayOf({ d, m, y }: Parts): string | null {
  if (y.length !== 4 || !m || !d) return null;
  const day = `${y}-${twoDigits(Number(m))}-${twoDigits(Number(d))}`;
  const at = Date.parse(`${day}T00:00Z`);
  return !Number.isNaN(at) && new Date(at).toISOString().startsWith(day) ? day : null;
}

/** Day, month and year as people say them. Typing moves on to the next part by itself. */
export function DateParts({
  locale,
  value,
  onChange,
  onFull,
  first,
}: {
  locale: Locale;
  value: Parts;
  onChange: (value: Parts) => void;
  /** The year is whole, so the form can move on. */
  onFull?: () => void;
  first?: Ref<HTMLInputElement>;
}) {
  const t = useTranslations('birth');
  const month = useRef<HTMLSelectElement>(null);
  const year = useRef<HTMLInputElement>(null);
  return (
    <>
      <label>
        <input
          ref={first}
          inputMode="numeric"
          autoComplete="bday-day"
          placeholder="14"
          value={value.d}
          onChange={(e) => {
            const d = onlyDigits(e.target.value, 2);
            onChange({ ...value, d });
            if (d.length === 2 || Number(d) > 3) month.current?.focus();
          }}
        />
        <small>{t('day')}</small>
      </label>
      <label>
        <select
          ref={month}
          autoComplete="bday-month"
          value={value.m}
          data-empty={!value.m || undefined}
          onChange={(e) => {
            onChange({ ...value, m: e.target.value });
            if (!value.y) year.current?.focus();
          }}
        >
          <option value="" disabled>
            {t('month')}
          </option>
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i} value={i + 1}>
              {dateWords(`2001-${twoDigits(i + 1)}-01`, locale, { month: 'long' })}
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
          value={value.y}
          onChange={(e) => {
            const y = onlyDigits(e.target.value, 4);
            onChange({ ...value, y });
            if (y.length === 4) onFull?.();
          }}
        />
        <small>{t('year')}</small>
      </label>
    </>
  );
}
