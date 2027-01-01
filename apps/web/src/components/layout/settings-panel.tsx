'use client';

import type { RasiId } from '@naazhi/core';
import { supportsHaptics } from '@naazhi/motion';
import { IconButton, Segmented, LIGHTS, Switch, type LightChoice } from '@naazhi/ui';
import { Settings2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useState, useSyncExternalStore } from 'react';
import { showToast } from '@/components/ui/olai-toast';
import { LeafPanel, Popover, PopoverTrigger } from '@/components/ui/popover';
import { useSettings, type MotionPreference } from '@/lib/settings/store';
import { useFeedback } from '@/lib/settings/use-feedback';

const noopSubscribe = () => () => {};

/** Light, movement, vibration, and a rasi of your own. */
export function SettingsPanel({
  rasis,
}: {
  /** Named on the server, so the header does not carry the whole atlas with it. */
  rasis: readonly { readonly id: RasiId; readonly name: string }[];
}) {
  const t = useTranslations('controls');
  const toastT = useTranslations('toast');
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
          <Settings2 className="size-4.5" aria-hidden />
        </IconButton>
      </PopoverTrigger>

      <LeafPanel title={t('settings')}>
        <div className="leaf-panel-field">
          <span>{t('theme')}</span>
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
        </div>
        <div className="leaf-panel-field">
          <span>{t('motion')}</span>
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
        </div>
        <label className="leaf-panel-field">
          <span>{t('myRasi')}</span>
          <select
            value={settings.myRasi ?? ''}
            onChange={(e) => {
              settings.setMyRasi((e.target.value || null) as RasiId | null);
              feedback.play('toggle');
              showToast(toastT('rasiUpdated'));
            }}
          >
            <option value="">{t('myRasiNone')}</option>
            {rasis.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <small>{t('myRasiHint')}</small>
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
      </LeafPanel>
    </Popover>
  );
}
