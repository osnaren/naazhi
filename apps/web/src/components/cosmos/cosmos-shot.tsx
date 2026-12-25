'use client';

import type { GrahaId } from '@naazhi/core';
import { useCosmos, type CosmosShot as Shot } from '@naazhi/three';
import { useEffect } from 'react';

/**
 * Drop into any page to frame the sky for it: `<CosmosShot shot="calm" />` or focus a graha.
 * Pages stay server components; this tiny client island does the talking.
 */
export function CosmosShot({ shot, focus = null }: { shot: Shot; focus?: GrahaId | null }) {
  useEffect(() => {
    const s = useCosmos.getState();
    s.setShot(shot);
    s.setFocus(focus);
    s.setNakshatra(null);
  }, [shot, focus]);
  return null;
}
