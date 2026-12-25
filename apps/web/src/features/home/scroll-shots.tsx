'use client';

import { ScrollTrigger, useGSAP } from '@naazhi/motion';
import { useCosmos, type CosmosShot } from '@naazhi/three';

/**
 * Connects page sections to the 3D camera: any element with `data-shot="..."` frames the sky
 * when it reaches the middle of the screen, and its scroll progress drives a slow orbit.
 * Sections with `data-nakshatra-scrub` also walk the highlight around the 27 stars.
 */
export function ScrollShots() {
  useGSAP(() => {
    const cosmos = useCosmos.getState();
    cosmos.setFocus(null);
    const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-shot]')).map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 45%',
        onToggle: (self) => {
          if (self.isActive)
            useCosmos.getState().setShot(el.dataset.shot as CosmosShot, self.progress);
        },
        onUpdate: (self) => {
          const state = useCosmos.getState();
          state.setProgress(self.progress);
          if (el.hasAttribute('data-nakshatra-scrub')) {
            state.setNakshatra(Math.min(26, Math.floor(self.progress * 27)));
          }
        },
        onLeave: () =>
          el.hasAttribute('data-nakshatra-scrub') && useCosmos.getState().setNakshatra(null),
        onLeaveBack: () =>
          el.hasAttribute('data-nakshatra-scrub') && useCosmos.getState().setNakshatra(null),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  });
  return null;
}
