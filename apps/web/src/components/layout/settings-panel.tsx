'use client';

import { supportsHaptics } from '@naazhi/motion';
import { IconButton, KuduFrame, Segmented, Switch, THEMES, type ThemeId } from '@naazhi/ui';
import { Settings2, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { useSettings, type MotionPreference } from '@/lib/settings/store';
import { useFeedback } from '@/lib/settings/use-feedback';

const noopSubscribe = () => () => {};

/** Theme, sound, vibration, motion and numeral preferences in one small panel. */
export function SettingsPanel() {
  const t = useTranslations('controls');
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const settings = useSettings();
  const feedback = useFeedback();
  const canVibrate = useSyncExternalStore(noopSubscribe, supportsHaptics, () => false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <IconButton
        label={t('settings')}
        aria-expanded={open}
        aria-controls={panelId}
        active={open}
        onClick={() => {
          feedback.play('tap');
          setOpen((o) => !o);
        }}
      >
        {open ? <X className="size-4.5" /> : <Settings2 className="size-4.5" />}
      </IconButton>
      {open && (
        <KuduFrame
          id={panelId}
          role="dialog"
          aria-label={t('settings')}
          className="absolute top-12 right-0 z-50 w-[min(21rem,calc(100vw-2rem))] origin-top-right animate-[popover-in_180ms_cubic-bezier(0.23,1,0.32,1)_both] space-y-5 bg-surface-strong/95 p-5 shadow-[0_24px_64px_rgb(0_0_0_/_0.6)] backdrop-blur-md"
        >
          <section className="space-y-2">
            <h3 className="text-xs tracking-[0.2em] text-muted uppercase">{t('theme')}</h3>
            <Segmented<ThemeId>
              label={t('theme')}
              size="sm"
              value={(theme as ThemeId) ?? 'night'}
              options={THEMES.map((th) => ({ value: th.id, label: t(`themes.${th.id}`) }))}
              onChange={(v) => {
                feedback.play('toggle');
                setTheme(v);
              }}
            />
          </section>
          <section className="space-y-2">
            <h3 className="text-xs tracking-[0.2em] text-muted uppercase">{t('motion')}</h3>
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
            <h3 className="text-xs tracking-[0.2em] text-muted uppercase">{t('numerals')}</h3>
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
        </KuduFrame>
      )}
    </div>
  );
}
