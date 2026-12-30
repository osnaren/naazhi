'use client';

import { useEffect, useRef } from 'react';
import { fitLongWords, lettersFor, setRem } from '@/lib/letters';

/** Keeps the page in step with the size of letters a person has chosen. Draws nothing. */
export function Letters() {
  const probe = useRef<HTMLElement>(null);
  useEffect(() => {
    const html = document.documentElement;
    const fitted = new Set<HTMLElement>();
    let frame = 0;
    let enlarged = false;
    const fit = () => {
      frame = 0;
      fitLongWords(document.body, fitted);
    };
    const soon = () => {
      if (enlarged && !frame) frame = requestAnimationFrame(fit);
    };
    const read = () => {
      const rem = parseFloat(getComputedStyle(html).fontSize);
      const letters = lettersFor(html.clientWidth, rem);
      if (letters) html.dataset.letters = letters;
      else delete html.dataset.letters;
      setRem(rem);
      const before = enlarged;
      enlarged = rem > 17;
      if (enlarged || before) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(fit);
      }
    };
    read();
    const sizes = new ResizeObserver(read);
    sizes.observe(probe.current!);
    sizes.observe(html);
    const words = new MutationObserver(soon);
    words.observe(document.body, { childList: true, characterData: true, subtree: true });
    // Letters of another shape arrive when the font does. A browser that cannot say so is left alone.
    document.fonts?.addEventListener('loadingdone', soon);
    return () => {
      cancelAnimationFrame(frame);
      document.fonts?.removeEventListener('loadingdone', soon);
      sizes.disconnect();
      words.disconnect();
    };
  }, []);
  return <i ref={probe} aria-hidden className="invisible fixed top-0 left-0 h-0 w-[1rem]" />;
}
