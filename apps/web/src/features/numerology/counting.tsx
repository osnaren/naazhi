'use client';

import { CountUp, gsap, useGSAP, useReducedMotion } from '@naazhi/motion';
import type { NameReading } from '@naazhi/numerology';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useFormatNumber } from './use-format-number';

/** Notes of a pentatonic scale in semitones, so counting letters plays a gentle melody. */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];

/**
 * The working, as a short performance: each letter turns over to show its value with a soft
 * note, the total runs up, then folds digit by digit to the root number.
 */
export function Counting({
  reading,
  runId,
  onComplete,
}: {
  reading: NameReading;
  runId: number;
  onComplete?: () => void;
}) {
  const t = useTranslations('numerology');
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const fmt = useFormatNumber();
  const counted = reading.letters.filter((l) => l.value !== null);
  const flipAt = (i: number) => 0.3 + i * Math.max(0.06, Math.min(0.12, 1.4 / counted.length));

  useGSAP(
    () => {
      if (reduced) {
        onComplete?.();
        return;
      }
      const tiles = gsap.utils.toArray<HTMLElement>('[data-tile]');
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('[data-tile-wrap]', { y: 24, opacity: 0, stagger: 0.03, duration: 0.6 });
      tiles.forEach((tile, i) => {
        tl.to(tile, { rotateX: 180, duration: 0.65, ease: 'power3.inOut' }, flipAt(i));
        tl.call(
          () => feedback.play('tick', { pitch: SCALE[i % SCALE.length] }),
          [],
          flipAt(i) + 0.2,
        );
      });
      tl.from('[data-total]', { opacity: 0, y: 14, duration: 0.6 }, '+=0.05');
      tl.from('[data-step]', { opacity: 0, x: -12, stagger: 0.4, duration: 0.7 }, '+=0.9');
      tl.call(() => onComplete?.(), [], '+=0.15');
    },
    { scope: ref, dependencies: [runId, reduced] },
  );

  return (
    <div ref={ref} className="nz-count">
      <ol aria-label={t('howCounted')}>
        {reading.letters.map((l) =>
          l.value === null ? (
            <li key={l.index} aria-hidden data-gap />
          ) : (
            <li key={l.index} data-tile-wrap>
              <span
                data-tile
                aria-hidden
                style={{ transform: reduced ? 'rotateX(180deg)' : undefined }}
              >
                <i>{l.char}</i>
                <i data-back>
                  <small>{l.char}</small>
                  {fmt(l.value)}
                </i>
              </span>
              <span className="sr-only">
                {l.char} {l.value}
              </span>
            </li>
          ),
        )}
      </ol>
      <p aria-hidden>
        <span data-total>
          {t('total')}{' '}
          <b>
            {reduced ? (
              fmt(reading.total)
            ) : (
              <CountUp
                key={runId}
                value={reading.total}
                format={fmt}
                duration={0.9}
                delay={flipAt(counted.length) + 0.4}
              />
            )}
          </b>
        </span>
        {reading.steps.slice(1).map((step, i) => (
          <span key={`${runId}-${i}`} data-step>
            → <b data-root={i === reading.steps.length - 2 || undefined}>{fmt(step)}</b>
          </span>
        ))}
      </p>
      <p className="sr-only">
        {counted.map((l) => l.value).join(' + ')} = {reading.total}, {t('reduces')} {reading.root}
      </p>
    </div>
  );
}
