'use client';

import { supportsWebGL, useStage } from '@naazhi/three';
import dynamic from 'next/dynamic';
import { useEffect, useState, useSyncExternalStore, type ComponentType } from 'react';

const Nothing: ComponentType<{ className?: string }> = () => null;
/** Without a connection the planets simply stay pictures. */
const StageCanvas = dynamic(
  () => import('@naazhi/three/canvas').catch(() => ({ default: Nothing })),
  { ssr: false },
);
const noopSubscribe = () => () => {};

/**
 * Mounts the site's single WebGL canvas once the page is idle and something on it wants 3D. Planets on the page draw into
 * it through <Planet>; without WebGL they keep showing their still portraits.
 */
export function StageHost() {
  const webgl = useSyncExternalStore(noopSubscribe, supportsWebGL, () => false);
  const wanted = useStage((s) => s.wanted > 0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!wanted) useStage.getState().setReady(false);
  }, [wanted]);
  useEffect(() => {
    if (!webgl) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 150));
    const id = ric(() => setReady(true), { timeout: 1200 });
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
  }, [webgl]);

  if (!webgl || !ready || !wanted) return null;
  // Above page content (views only draw inside their own boxes, which never hold text) and
  // below the header and overlays, so a planet inside a solid card still shows.
  return <StageCanvas className="z-30" />;
}
