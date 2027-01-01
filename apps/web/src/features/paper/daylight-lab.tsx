'use client';

import { daylightKalams } from '@naazhi/core';
import type { Locale } from '@naazhi/i18n';
import * as Dialog from '@radix-ui/react-dialog';
import { RotateCcw, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';
import './daylight-lab.css';
import { clockOf, partOfDay } from './words';

const WEEKDAYS = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ta: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'],
} as const;

const fmtTime = (mins: number, locale: Locale) => {
  const wrapped = ((Math.round(mins) % 1440) + 1440) % 1440;
  return `${partOfDay(wrapped, locale)} ${clockOf(wrapped)}`;
};

const toTimeInput = (mins: number) => {
  const m = Math.round(mins);
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
};

const fromTimeInput = (val: string) => {
  const [h, m] = val.split(':').map(Number);
  if (h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

export interface DaylightLabProps {
  initialSunriseMin: number;
  initialSunsetMin: number;
  initialWeekday: number;
  cityName: string;
  dateLabel: string;
  locale: Locale;
}

/**
 * Exhibit One · Stretch the Daylight.
 * Interactive eight-part solar divider demonstrating how sunrise & sunset set the length of each
 * eighth while the weekday chooses which eighth belongs to Rahu Kalam, Yamagandam and Kuligai.
 */
export function DaylightLab({
  initialSunriseMin,
  initialSunsetMin,
  initialWeekday,
  cityName,
  dateLabel,
  locale,
}: DaylightLabProps) {
  const t = useTranslations('daylightLab');
  const feedback = useFeedback();

  const [sunrise, setSunrise] = useState(Math.round(initialSunriseMin));
  const [sunset, setSunset] = useState(Math.round(initialSunsetMin));
  const [weekday, setWeekday] = useState(initialWeekday);

  const simulated =
    sunrise !== Math.round(initialSunriseMin) ||
    sunset !== Math.round(initialSunsetMin) ||
    weekday !== initialWeekday;

  const span = Math.max(240, sunset - sunrise);
  const eighth = span / 8;
  const baseDay = Date.UTC(2027, 0, 1);
  const startMs = baseDay + sunrise * 60_000;
  const kalams = daylightKalams(new Date(startMs), new Date(baseDay + sunset * 60_000), weekday);
  const slotOf = (w: { start: Date }) =>
    Math.min(8, Math.max(1, Math.round((+w.start - startMs) / (eighth * 60_000)) + 1));
  const rahuSlot = slotOf(kalams.rahuKalam);
  const yamaSlot = slotOf(kalams.yamagandam);
  const gulikaiSlot = slotOf(kalams.gulikai);

  const spanH = Math.floor(span / 60);
  const spanM = Math.round(span % 60);
  const eighthRounded = Math.round(eighth * 10) / 10;

  const parts = Array.from({ length: 8 }, (_, idx) => {
    const slot = idx + 1;
    const from = sunrise + idx * eighth;
    const to = sunrise + slot * eighth;
    return {
      slot,
      from,
      to,
      isRahu: slot === rahuSlot,
      isYama: slot === yamaSlot,
      isGulikai: slot === gulikaiSlot,
    };
  });

  const activeRahu = parts[rahuSlot - 1]!;

  const applySunrise = (next: number) => {
    const clamped = Math.min(Math.max(240, next), sunset - 240);
    setSunrise(clamped);
  };
  const applySunset = (next: number) => {
    const clamped = Math.max(Math.min(1320, next), sunrise + 240);
    setSunset(clamped);
  };

  return (
    <div className="nz-dlab">
      <div className="nz-dlab-status" data-sim={simulated || undefined} role="status">
        {simulated ? t('simulation') : t('realBasis', { city: cityName, date: dateLabel })}
      </div>

      {/* Live readout of the computed Rahu Kalam */}
      <div className="nz-dlab-result">
        <div>
          <span className="nz-dlab-kicker">
            {t('rahuTag')} · {t('slotOf', { n: rahuSlot })}
          </span>
          <strong className="nz-dlab-clock">
            {fmtTime(activeRahu.from, locale)} – {fmtTime(activeRahu.to, locale)}
          </strong>
        </div>
        <p className="nz-dlab-formula">
          {t('formula', {
            span: t('hoursMins', { h: spanH, m: spanM }),
            part: t('minutes', { n: eighthRounded }),
            weekday: WEEKDAYS[locale][weekday]!,
            slot: rahuSlot,
          })}
        </p>
      </div>

      {/* Interactive proportional 8-part solar ribbon */}
      <div className="nz-dlab-bar" aria-hidden>
        {parts.map((p) => (
          <div
            key={p.slot}
            className="nz-dlab-seg"
            data-rahu={p.isRahu || undefined}
            data-yama={p.isYama || undefined}
            data-gulikai={p.isGulikai || undefined}
          >
            <b>{p.slot}</b>
            <small>{clockOf(Math.round(p.from))}</small>
          </div>
        ))}
      </div>

      {/* Controls: sunrise, sunset, weekday */}
      <div className="nz-dlab-controls">
        <label className="nz-dlab-field">
          <span>
            {t('sunrise')} · <b>{fmtTime(sunrise, locale)}</b>
          </span>
          <div className="nz-dlab-inputs">
            <input
              type="range"
              min={270}
              max={540}
              step={1}
              value={sunrise}
              onChange={(e) => applySunrise(Number(e.target.value))}
            />
            <input
              type="time"
              aria-label={t('sunrise')}
              value={toTimeInput(sunrise)}
              onChange={(e) => {
                const v = fromTimeInput(e.target.value);
                if (v !== null) applySunrise(v);
              }}
            />
          </div>
        </label>

        <label className="nz-dlab-field">
          <span>
            {t('sunset')} · <b>{fmtTime(sunset, locale)}</b>
          </span>
          <div className="nz-dlab-inputs">
            <input
              type="range"
              min={930}
              max={1230}
              step={1}
              value={sunset}
              onChange={(e) => applySunset(Number(e.target.value))}
            />
            <input
              type="time"
              aria-label={t('sunset')}
              value={toTimeInput(sunset)}
              onChange={(e) => {
                const v = fromTimeInput(e.target.value);
                if (v !== null) applySunset(v);
              }}
            />
          </div>
        </label>

        <fieldset className="nz-dlab-days">
          <legend>{t('weekday')}</legend>
          <div>
            {WEEKDAYS[locale].map((label, idx) => (
              <button
                key={label}
                type="button"
                aria-pressed={weekday === idx}
                onClick={() => {
                  feedback.play('tick');
                  setWeekday(idx);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Presets & Reset */}
      <div className="nz-dlab-actions">
        <button
          type="button"
          className="nz-dlab-btn"
          onClick={() => {
            feedback.play('toggle');
            setSunrise(360);
            setSunset(1080);
          }}
        >
          {t('fixedHint')}
        </button>
        {simulated && (
          <button
            type="button"
            className="nz-dlab-btn nz-dlab-reset"
            onClick={() => {
              feedback.play('tap');
              setSunrise(Math.round(initialSunriseMin));
              setSunset(Math.round(initialSunsetMin));
              setWeekday(initialWeekday);
            }}
          >
            <RotateCcw className="size-4" aria-hidden />
            {t('reset', { city: cityName })}
          </button>
        )}
      </div>

      {/* Equivalent accessible table of all 8 eighths */}
      <table className="nz-dlab-table">
        <caption className="sr-only">{t('tableCaption')}</caption>
        <tbody>
          {parts.map((p) => (
            <tr key={p.slot} data-rahu={p.isRahu || undefined}>
              <th>{t('slotOf', { n: p.slot })}</th>
              <td>
                {fmtTime(p.from, locale)} – {fmtTime(p.to, locale)}
              </td>
              <td>
                {p.isRahu
                  ? t('rahuTag')
                  : p.isYama
                    ? t('yamaTag')
                    : p.isGulikai
                      ? t('gulikaiTag')
                      : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Modal palm-leaf wrapper for opening Stretch the Daylight directly from the daily sheet. */
export function DaylightLabDialog({
  open,
  onClose,
  ...labProps
}: DaylightLabProps & { open: boolean; onClose: () => void }) {
  const t = useTranslations('daylightLab');
  const p = useTranslations('paper');
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="pp-leaf-shade" />
        <Dialog.Content className="pp-leaf pp-leaf-wide olai-grain">
          <i className="pp-leaf-hole" aria-hidden />
          <Dialog.Title className="pp-leaf-title">{t('title')}</Dialog.Title>
          <Dialog.Description className="pp-leaf-body">{t('lead')}</Dialog.Description>
          <DaylightLab {...labProps} />
          <Dialog.Close className="pp-leaf-close" aria-label={p('close')}>
            <X className="size-5" aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
