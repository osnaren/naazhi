'use client';

import type { GrahaId } from '@naazhi/core';
import { cn } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { NakshatraAsterism } from '@/components/illustrations/nakshatra-asterism';
import { Link } from '@/i18n/navigation';
import { useFeedback } from '@/lib/settings/use-feedback';
import './atlas.css';
import { useSkyNow } from './use-sky-now';

export interface NakshatraListItem {
  readonly id: string;
  readonly index: number;
  readonly name: string;
  readonly lordId: GrahaId;
  readonly symbol: string;
  readonly summary: string;
}

/** The star the Moon is with today, then all 27 on open sky. */
export function NakshatraExplorer({
  stars,
  lords,
}: {
  stars: readonly NakshatraListItem[];
  lords: readonly { id: GrahaId; name: string }[];
}) {
  const t = useTranslations('nakshatras');
  const feedback = useFeedback();
  const sky = useSkyNow();
  const [lord, setLord] = useState<GrahaId | null>(null);
  const tonight = sky && stars.find((s) => s.id === sky.reading.nakshatram.id);

  return (
    <div className="space-y-16">
      <section className="star-now" aria-label={t('tonight')}>
        {tonight && (
          <Link href={`/nakshatras/${tonight.id}`}>
            <i className="star-now-moon" aria-hidden />
            <NakshatraAsterism index={tonight.index} />
            <span>
              <small>{t('tonight')}</small>
              <b>{tonight.name}</b>
              <span>{tonight.summary}</span>
            </span>
          </Link>
        )}
      </section>

      <section className="space-y-8">
        <div>
          <p className="mb-3 text-ink-soft">{t('filter')}</p>
          <div className="nz-chips">
            {[{ id: null, name: t('filterAll') }, ...lords].map((l) => (
              <button
                key={l.id ?? 'all'}
                type="button"
                aria-pressed={lord === l.id}
                onClick={() => {
                  setLord(l.id);
                  feedback.play('tick');
                }}
                className={cn('nz-press', lord === l.id ? 'nz-lamp' : 'nz-slot')}
              >
                {l.id && (
                  // eslint-disable-next-line @next/next/no-img-element -- static portrait
                  <img src={`/portraits/${l.id}.webp`} alt="" />
                )}
                {l.name}
              </button>
            ))}
          </div>
        </div>
        <ol className="star-field">
          {stars.map((star) => (
            <li key={star.id} data-dim={(lord && star.lordId !== lord) || undefined}>
              <Link href={`/nakshatras/${star.id}`}>
                {star.id === tonight?.id && <i className="star-moon" aria-hidden />}
                <NakshatraAsterism index={star.index} />
                <b>{star.name}</b>
                <small>{star.symbol}</small>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
