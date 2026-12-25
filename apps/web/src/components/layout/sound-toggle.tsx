'use client';

import { getAudioEngine } from '@naazhi/audio';
import { IconButton } from '@naazhi/ui';
import { Volume2, VolumeX } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSettings } from '@/lib/settings/store';

/** Sound is off until someone asks for it. This click is the gesture that unlocks audio. */
export function SoundToggle() {
  const t = useTranslations('controls');
  const sound = useSettings((s) => s.sound);
  const setSound = useSettings((s) => s.setSound);

  const toggle = async () => {
    const engine = getAudioEngine();
    if (sound) {
      engine.play('toggle');
      setSound(false);
    } else {
      await engine.enable();
      engine.play('reveal');
      setSound(true);
    }
  };

  return (
    <IconButton label={sound ? t('soundOff') : t('soundOn')} active={sound} onClick={toggle}>
      {sound ? <Volume2 className="size-4.5" /> : <VolumeX className="size-4.5" />}
      {sound && <span className="sr-only">{t('sound')}</span>}
    </IconButton>
  );
}
