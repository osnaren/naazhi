'use client';

import { NAKSHATRA_IDS, tamilNamingLetters, type NakshatraId, type Pada } from '@naazhi/core';
import { Button } from '@naazhi/ui';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { useBirth, useNatal } from '@/features/birth/birth';
import { BirthLeaf } from '@/features/birth/birth-leaf';
import { queueName } from '@/features/numerology/handoff';
import { useRouter } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import '@/features/tools/workbenches.css';
import './naming.css';

const QUARTERS: readonly Pada[] = [1, 2, 3, 4];

/** The letter a child's name begins with, written large on the floor in rice flour. */
export function NamingWorkbench({
  starNames,
}: {
  starNames: Readonly<Record<NakshatraId, string>>;
}) {
  const t = useTranslations('namingPage');
  const router = useRouter();
  const feedback = useFeedback();
  const { birth } = useBirth();
  const natal = useNatal(birth);
  const [picked, setPicked] = useState<NakshatraId | null>(null);
  const [name, setName] = useState('');
  const field = useRef<HTMLInputElement>(null);

  const moon = natal?.chart.planets.find((p) => p.graha === 'chandran');
  const star = picked ?? moon?.star;
  if (!star)
    return (
      <div className="tb" aria-busy>
        <BirthLeaf />
        <div className="min-h-[70svh]" />
      </div>
    );
  const mine = moon && star === moon.star ? moon.pada : null;

  return (
    <div className="tb">
      <div className="nm">
        <div className="space-y-6">
          <BirthLeaf onWritten={() => setPicked(null)} />
          <label className="tb-field max-w-md">
            <span>{t('starLabel')}</span>
            <select
              value={star}
              onChange={(e) => {
                feedback.play('tick');
                setPicked(e.target.value as NakshatraId);
              }}
            >
              {NAKSHATRA_IDS.map((id) => (
                <option key={id} value={id}>
                  {starNames[id]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <section className="nm-letters">
          <h2 className="tb-h">{t('four', { star: starNames[star] })}</h2>
          <p className="tb-note">{t('tap')}</p>
          <ul key={star}>
            {QUARTERS.map((pada) => {
              const { options, sameSpelling } = tamilNamingLetters(star, pada);
              const letters = options[0]!.letters;
              return (
                <li key={pada} data-mine={pada === mine || undefined}>
                  <button
                    type="button"
                    onClick={() => {
                      feedback.play('reveal');
                      setName(letters);
                      field.current?.focus();
                      field.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    }}
                  >
                    <b lang="ta">{letters}</b>
                    <span>{t('padam', { n: pada })}</span>
                    {pada === mine && <em>{t('mine')}</em>}
                    {!sameSpelling && <small>{t('also', { letters: options[1]!.letters })}</small>}
                  </button>
                </li>
              );
            })}
          </ul>
          <form
            className="nm-name"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return field.current?.focus();
              queueName(name.trim());
              router.push('/numerology');
            }}
          >
            <label className="tb-field">
              <span>{t('nameLabel')}</span>
              <input
                ref={field}
                value={name}
                maxLength={60}
                autoComplete="off"
                enterKeyHint="go"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <Button type="submit" icon={<ArrowRight className="size-5" aria-hidden />}>
              {t('check')}
            </Button>
          </form>
          <p className="tb-note">{t('source')}</p>
        </section>
      </div>
    </div>
  );
}
