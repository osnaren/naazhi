'use client';

import { GRAHAS } from '@naazhi/content';
import type { GrahaId } from '@naazhi/core';
import { useReducedMotion } from '@naazhi/motion';
import { supportsWebGL, useCosmos, type GrahaPalette } from '@naazhi/three';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import dynamic from 'next/dynamic';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { GrahaHoverLabel } from './graha-hover-label';

const CosmosCanvas = dynamic(() => import('@naazhi/three/canvas'), { ssr: false });

const PALETTE = Object.fromEntries(GRAHAS.map((g) => [g.id, g.visual])) as Record<
  GrahaId,
  GrahaPalette
>;
const noopSubscribe = () => () => {};
const LINE_COLOR: Record<string, string> = { night: '#e8c27a', dawn: '#c89a3c', temple: '#ffcf5a' };

/**
 * The fixed 3D sky behind every page. It loads after the page is idle so it never delays the
 * first paint, and falls back to a painted gradient where WebGL is missing.
 */
export function CosmosBackground() {
  const t = useTranslations('a11y');
  const reduced = useReducedMotion();
  const router = useRouter();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { resolvedTheme } = useTheme();
  const [ready, setReady] = useState(false);
  const webgl = useSyncExternalStore(noopSubscribe, supportsWebGL, () => false);

  useEffect(() => {
    if (!webgl) return;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const id = ric(() => setReady(true));
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
  }, [webgl]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-bg-deep">
      <div className="cosmos-fallback absolute inset-0" />
      {webgl && ready && (
        <div
          className="cosmos-fade-in pointer-events-auto absolute inset-0"
          style={{ opacity: 'var(--nz-scene-opacity)' }}
          role="img"
          aria-label={t('sceneLabel')}
        >
          <CosmosCanvas
            palette={PALETTE}
            lineColor={LINE_COLOR[resolvedTheme ?? 'night']}
            reducedMotion={reduced}
            onSelect={(id) => {
              useCosmos.getState().setFocus(id);
              router.push(`/grahas/${id}`);
            }}
          />
        </div>
      )}
      <div
        className={
          isHome
            ? 'cosmos-veil absolute inset-0'
            : 'cosmos-veil cosmos-veil-strong absolute inset-0'
        }
      />
      <GrahaHoverLabel />
    </div>
  );
}
