'use client';

import { useEffect, useState, type ComponentType } from 'react';

/** Softens a mouse wheel. A finger already scrolls smoothly, so a phone never fetches it. */
export function Wheel() {
  const [Smooth, setSmooth] = useState<ComponentType | null>(null);
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let gone = false;
    const timer = setTimeout(() => {
      // Without a connection the wheel simply stays as it was.
      import('@naazhi/motion/smooth-scroll')
        .then((m) => !gone && setSmooth(() => m.SmoothScroll))
        .catch(() => undefined);
    }, 1200);
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, []);
  return Smooth && <Smooth />;
}
