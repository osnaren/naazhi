'use client';

import { getGraha } from '@naazhi/content';
import { pick } from '@naazhi/i18n';
import { gsap, useGSAP, useReducedMotion } from '@naazhi/motion';
import { analyzeName } from '@naazhi/numerology';
import { useLocale } from 'next-intl';
import { useRef } from 'react';

/** A looping, self-playing example: letters turn into numbers and fold into one graha. */
export function NameDemo({ name }: { name: string }) {
  const locale = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const reading = analyzeName(name);
  const graha = reading.graha ? getGraha(reading.graha) : null;

  useGSAP(
    () => {
      if (reduced) return;
      const tl = gsap.timeline({
        repeat: -1,
        repeatDelay: 2.5,
        scrollTrigger: {
          trigger: ref.current,
          start: 'top 80%',
          toggleActions: 'play pause resume pause',
        },
      });
      tl.from('[data-letter]', { y: 20, opacity: 0, stagger: 0.08, duration: 0.6 })
        .from('[data-value]', { y: -12, opacity: 0, stagger: 0.12, duration: 0.5 }, '-=0.2')
        .from('[data-sum]', { scale: 0.6, opacity: 0, duration: 0.8, ease: 'back.out(2)' })
        .from('[data-root]', { scale: 0.3, opacity: 0, duration: 1, ease: 'expo.out' }, '+=0.2')
        .to({}, { duration: 2 });
    },
    { scope: ref, dependencies: [reduced, name] },
  );

  return (
    <div
      ref={ref}
      className="space-y-5"
      aria-label={`${reading.normalized} = ${reading.total} = ${reading.root}`}
    >
      <div className="flex flex-wrap gap-2" aria-hidden>
        {reading.letters
          .filter((l) => l.value !== null)
          .map((l) => (
            <span
              key={l.index}
              className="flex w-10 flex-col items-center rounded-xl border border-line py-2"
            >
              <span data-letter className="font-display text-xl text-ink">
                {l.char}
              </span>
              <span data-value className="text-sm text-gold tabular-nums">
                {l.value}
              </span>
            </span>
          ))}
      </div>
      <div className="flex items-center gap-4 font-display text-3xl" aria-hidden>
        <span data-sum className="text-ink-soft tabular-nums">
          {reading.steps.join(' → ')}
        </span>
        {graha && (
          <span data-root className="flex items-center gap-2 text-gold">
            <span className="glyph">{graha.glyph}</span>
            <span className="text-xl">{pick(graha.name, locale)}</span>
          </span>
        )}
      </div>
    </div>
  );
}
