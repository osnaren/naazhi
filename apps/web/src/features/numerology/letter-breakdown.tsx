'use client';

import { CountUp, gsap, useGSAP, useReducedMotion } from '@naazhi/motion';
import type { NameReading } from '@naazhi/numerology';
import { cn } from '@naazhi/ui';
import { useTranslations } from 'next-intl';
import { useRef } from 'react';
import { useFeedback } from '@/lib/settings/use-feedback';
import { useFormatNumber } from './use-format-number';

/** Notes of a pentatonic scale in semitones, so counting letters plays a gentle melody. */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];

export interface LetterBreakdownProps {
  reading: NameReading;
  /** Changes on every new reveal so the animation replays. */
  runId: number;
  onComplete?: () => void;
}

/**
 * The working, shown as a performance: each letter flips to its value with a soft note,
 * the total counts up, then folds down step by step to the root number.
 */
export function LetterBreakdown({ reading, runId, onComplete }: LetterBreakdownProps) {
  const t = useTranslations('numerology');
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const feedback = useFeedback();
  const fmt = useFormatNumber();
  const counted = reading.letters.filter((l) => l.value !== null);

  useGSAP(
    () => {
      if (reduced) {
        onComplete?.();
        return;
      }
      const tiles = gsap.utils.toArray<HTMLElement>('[data-tile]');
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('[data-tile-wrap]', { y: 30, opacity: 0, stagger: 0.04, duration: 0.7 });
      tiles.forEach((tile, i) => {
        tl.to(tile, { rotateX: 180, duration: 0.7, ease: 'power3.inOut' }, 0.35 + i * 0.11);
        tl.call(
          () => feedback.play('tick', { pitch: SCALE[i % SCALE.length] }),
          [],
          0.55 + i * 0.11,
        );
      });
      tl.from('[data-total]', { opacity: 0, y: 16, duration: 0.6 }, '+=0.1');
      tl.from('[data-step]', { opacity: 0, x: -14, stagger: 0.35, duration: 0.6 }, '+=0.9');
      tl.call(() => onComplete?.());
    },
    { scope: ref, dependencies: [runId, reduced] },
  );

  return (
    <div ref={ref} className="space-y-6">
      <h3 className="text-xs tracking-[0.22em] text-muted uppercase">{t('howCounted')}</h3>
      <ol className="flex flex-wrap gap-2 [perspective:800px]" aria-label={t('howCounted')}>
        {reading.letters.map((l) =>
          l.value === null ? (
            <li key={l.index} aria-hidden className="w-3" />
          ) : (
            <li key={l.index} data-tile-wrap className="relative h-16 w-12">
              <span
                data-tile
                className="absolute inset-0 [transform-style:preserve-3d]"
                style={{ transform: reduced ? 'rotateX(180deg)' : undefined }}
              >
                <span className="absolute inset-0 flex items-center justify-center rounded-xl border border-line bg-surface font-display text-2xl text-ink [backface-visibility:hidden]">
                  {l.char}
                </span>
                <span className="absolute inset-0 flex [transform:rotateX(180deg)] flex-col items-center justify-center rounded-xl border border-gold/50 bg-surface-strong [backface-visibility:hidden]">
                  <span className="text-[0.65rem] text-muted">{l.char}</span>
                  <span className="font-display text-2xl text-gold">{fmt(l.value)}</span>
                </span>
              </span>
              <span className="sr-only">
                {l.char} {l.value}
              </span>
            </li>
          ),
        )}
      </ol>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 font-display text-2xl text-ink-soft">
        <span data-total className="flex items-baseline gap-3">
          <span className="font-sans text-sm tracking-[0.18em] text-muted uppercase">
            {t('total')}
          </span>
          <span className="text-4xl text-ink tabular-nums">
            {reduced ? (
              fmt(reading.total)
            ) : (
              <CountUp
                key={runId}
                value={reading.total}
                format={fmt}
                duration={1}
                delay={0.7 + counted.length * 0.11}
              />
            )}
          </span>
        </span>
        {reading.steps.slice(1).map((step, i) => (
          <span key={`${runId}-${i}`} data-step className="flex items-baseline gap-3">
            <span className="text-base text-muted">→</span>
            <span
              className={cn(
                'tabular-nums',
                i === reading.steps.length - 2 ? 'text-4xl text-gold' : 'text-3xl',
              )}
            >
              {fmt(step)}
            </span>
          </span>
        ))}
      </div>
      <p className="sr-only">
        {counted.map((l) => l.value).join(' + ')} = {reading.total}, {t('reduces')} {reading.root}
      </p>
    </div>
  );
}
