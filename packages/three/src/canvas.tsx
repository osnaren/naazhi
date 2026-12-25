'use client';

import { useTexture, View } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useEffect } from 'react';
import { ACESFilmicToneMapping } from 'three';
import { ALL_TEXTURES } from './looks';
import { useStage } from './store';

/**
 * The one WebGL canvas for the whole site. It sits fixed behind the page and draws every
 * <PlanetView> through its own scissor rectangle, so a page can show several planets with a
 * single GPU context. It never covers text: views only draw inside their own boxes.
 */
export default function StageCanvas({ className }: { className?: string }) {
  useEffect(() => {
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const id = ric(() => ALL_TEXTURES.forEach((url) => useTexture.preload(url)));
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id as number);
  }, []);

  return (
    <Canvas
      className={className}
      style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 30 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        requestAnimationFrame(() => useStage.getState().setReady(true));
      }}
    >
      <View.Port />
    </Canvas>
  );
}
