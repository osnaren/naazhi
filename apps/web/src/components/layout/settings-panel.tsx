'use client';

import { RASIS } from '@naazhi/content';
import type { RasiId } from '@naazhi/core';
import { pick, type Locale } from '@naazhi/i18n';
import { supportsHaptics } from '@naazhi/motion';
import { IconButton, Segmented, LIGHTS, Switch, type LightChoice } from '@naazhi/ui';
import { Settings2, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useState, useSyncExternalStore } from 'react';
import { showToast } from '@/components/ui/olai-toast';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useSettings, type DasaYearPreference, type MotionPreference } from '@/lib/settings/store';
import { useFeedback } from '@/lib/settings/use-feedback';

const noopSubscribe = () => () => {};

/** Theme, personal Rasi, Dasa year rule, sound, vibration, motion and numeral preferences. */
export function SettingsPanel() {
  const t = useTranslations('controls');
  const nav = useTranslations('nav');
  const toastT = useTranslations('toast');
  const dasaT = useTranslations('dasaPage.yearRules');
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const settings = useSettings();
  const feedback = useFeedback();
  const canVibrate = useSyncExternalStore(noopSubscribe, supportsHaptics, () => false);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        feedback.play('tap');
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <IconButton label={t('settings')} active={open}>
          {open ? <X className="size-4.5" /> : <Settings2 className="size-4.5" />}
        </IconButton>
      </PopoverTrigger>

      <PopoverContent aria-label={t('settings')}>
        <div className="flex items-center justify-between border-b border-line pb-3">
          <span className="font-mono text-xs text-gold">{t('settings')}</span>
          <PopoverClose asChild>
            <IconButton label={nav('close')}>
              <X className="size-4" />
            </IconButton>
          </PopoverClose>
        </div>

        <section className="space-y-2">
          <h3 className="text-xs text-muted">{t('theme')}</h3>
          <Segmented<LightChoice>
            label={t('theme')}
            size="sm"
            value={(theme as LightChoice) ?? 'system'}
            options={LIGHTS.map((l) => ({ value: l, label: t(`themes.${l}`) }))}
            onChange={(v) => {
              feedback.play('toggle');
              setTheme(v);
            }}
          />
        </section>

        <section className="space-y-2">
          <h3 className="text-xs text-muted">{t('motion')}</h3>
          <Segmented<MotionPreference>
            label={t('motion')}
            size="sm"
            value={settings.motion}
            options={(['system', 'full', 'reduced'] as const).map((m) => ({
              value: m,
              label: t(`motionOptions.${m}`),
            }))}
            onChange={(v) => {
              feedback.play('toggle');
              settings.setMotion(v);
            }}
          />
        </section>

        <section className="space-y-2">
          <h3 className="text-xs text-muted">{t('numerals')}</h3>
          <Segmented
            label={t('numerals')}
            size="sm"
            value={settings.numerals}
            options={(['latin', 'tamil'] as const).map((n) => ({
              value: n,
              label: t(`numeralOptions.${n}`),
            }))}
            onChange={(v) => {
              feedback.play('toggle');
              settings.setNumerals(v);
            }}
          />
        </section>

        <section className="space-y-3 border-t border-line pt-4">
          <label className="block space-y-1.5">
            <span className="text-xs text-muted">{t('myRasi')}</span>
            <select
              value={settings.myRasi ?? ''}
              onChange={(e) => {
                const next = (e.target.value || null) as RasiId | null;
                settings.setMyRasi(next);
                feedback.play('toggle');
                showToast(toastT('rasiUpdated'));
              }}
              className="min-h-11 w-full rounded border border-line-strong bg-bg px-3 text-base font-semibold text-ink"
            >
              <option value="">{t('myRasiNone')}</option>
              {RASIS.map((r) => (
                <option key={r.id} value={r.id}>
                  {pick(r.name, locale)}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs text-muted">{t('dasaYear')}</span>
            <select
              value={settings.dasaYear}
              onChange={(e) => {
                settings.setDasaYear(e.target.value as DasaYearPreference);
                feedback.play('toggle');
              }}
              className="min-h-11 w-full rounded border border-line-strong bg-bg px-3 text-base font-semibold text-ink"
            >
              <option value="solar">{dasaT('solar')}</option>
              <option value="gregorian">{dasaT('gregorian')}</option>
              <option value="savana">{dasaT('savana')}</option>
            </select>
          </label>
        </section>

        <section className="space-y-3 border-t border-line pt-4">
          <label className="block space-y-1.5">
            <span className="text-sm text-ink">{t('volume')}</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) => settings.setVolume(Number(e.target.value))}
              className="w-full accent-[var(--nz-gold)]"
            />
          </label>
          {canVibrate && (
            <Switch
              label={t('haptics')}
              description={t('hapticsHint')}
              checked={settings.haptics}
              onCheckedChange={(v) => {
                settings.setHaptics(v);
                feedback.play('toggle');
              }}
            />
          )}
        </section>
      </PopoverContent>
    </Popover>
  );
}
