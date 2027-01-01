'use client';

import { getAudioEngine, SOUNDSCAPE_TRACKS, type AmbientScene } from '@naazhi/audio';
import { Button, IconButton } from '@naazhi/ui';
import { Volume2, VolumeX } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { LeafPanel, Popover, PopoverTrigger } from '@/components/ui/popover';
import { usePathname } from '@/i18n/navigation';
import { useSettings } from '@/lib/settings/store';

type Scene = Exclude<AmbientScene, 'silence'>;

/** What each part of Naazhi sounds like, until someone picks a raga of their own. */
function sceneOf(path: string): Scene {
  const first = path.split('/')[1] ?? '';
  if (!first) return 'river';
  if (['today', 'calendar', 'muhurtham', 'naming'].includes(first)) return 'hamsadhwani';
  if (['numerology', 'kolam', 'porutham'].includes(first)) return 'mohanam';
  if (['grahas', 'rasis', 'nakshatras', 'numbers'].includes(first)) return 'kalyani';
  if (['learn', 'glossary', 'sources', 'privacy'].includes(first)) return 'focus';
  if (['roadmap', 'tools', 'jathagam', 'dasa', 'lagnam'].includes(first)) return 'temple';
  return 'cosmos';
}

/** Sound is always off until someone asks for it here. Every note is made on the phone itself. */
export function SoundToggle() {
  const t = useTranslations('controls');
  const ta = useLocale() === 'ta';
  const here = sceneOf(usePathname());
  const sound = useSettings((s) => s.sound);
  const volume = useSettings((s) => s.volume);
  const setSound = useSettings((s) => s.setSound);
  const setVolume = useSettings((s) => s.setVolume);
  const [chosen, setChosen] = useState<Scene | null>(null);
  const scene = chosen ?? here;

  useEffect(() => {
    if (sound) getAudioEngine().setScene(scene, 1.4);
  }, [scene, sound]);

  const listen = async (next: Scene | null) => {
    setChosen(next);
    const engine = getAudioEngine();
    if (!sound) {
      await engine.enable();
      setSound(true);
    }
    engine.play('veenaPluck');
  };
  const hush = () => {
    getAudioEngine().play('toggle');
    setSound(false);
  };
  const row = (id: Scene | null, name: string, mood: string) => (
    <label key={id ?? 'page'} className="snd-row" data-on={(sound && chosen === id) || undefined}>
      <input
        type="radio"
        name="naazhi-sound"
        className="sr-only"
        checked={chosen === id}
        onChange={() => void listen(id)}
      />
      <b>{name}</b>
      <small>{mood}</small>
      <i aria-hidden />
    </label>
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton label={t('sound')} active={sound}>
          {sound ? (
            <Volume2 className="size-4.5" aria-hidden />
          ) : (
            <VolumeX className="size-4.5" aria-hidden />
          )}
        </IconButton>
      </PopoverTrigger>
      <LeafPanel title={t('sound')}>
        <Button
          className="w-full"
          variant={sound ? 'outline' : 'primary'}
          onClick={() => (sound ? hush() : void listen(chosen))}
        >
          {sound ? t('soundOff') : t('soundOn')}
        </Button>
        <fieldset className="snd">
          <legend>{t('hear')}</legend>
          {row(null, t('withPage'), t('withPageHint'))}
          {SOUNDSCAPE_TRACKS.map((r) =>
            row(r.id as Scene, ta ? r.nameTa : r.nameEn, ta ? r.moodTa : r.moodEn),
          )}
        </fieldset>
        <label className="leaf-panel-field">
          <span>{t('volume')}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
          />
        </label>
      </LeafPanel>
    </Popover>
  );
}
