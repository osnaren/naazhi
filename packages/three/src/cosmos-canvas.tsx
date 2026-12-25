'use client';

import type { GrahaId } from '@naazhi/core';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { Suspense, useState } from 'react';
import { CosmosScene } from './cosmos-scene';
import type { GrahaPalette } from './layout';
import { useCosmos } from './store';

export interface CosmosCanvasProps {
  palette: Readonly<Record<GrahaId, GrahaPalette>>;
  lineColor?: string;
  reducedMotion?: boolean;
  onSelect?: (id: GrahaId) => void;
  className?: string;
}

/**
 * The living sky behind the whole site. Renders at up to 2x pixel ratio, steps down
 * automatically when frames drop, and drops post effects on weak devices.
 */
export default function CosmosCanvas({
  palette,
  lineColor = '#e8c27a',
  reducedMotion = false,
  onSelect,
  className,
}: CosmosCanvasProps) {
  const quality = useCosmos((s) => s.quality);
  const setQuality = useCosmos((s) => s.setQuality);
  const [dpr, setDpr] = useState<[number, number]>([1, 2]);

  return (
    <Canvas
      className={className}
      dpr={dpr}
      camera={{ position: [0, 3.2, 40], fov: 42, near: 0.1, far: 1200 }}
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => gl.setClearColor('#020309')}
      onPointerMissed={() => useCosmos.getState().setHovered(null)}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr([1, 1.25]);
          setQuality('low');
        }}
        onIncline={() => setDpr([1, 2])}
        flipflops={3}
        onFallback={() => setQuality('low')}
      />
      <AdaptiveDpr pixelated={false} />
      <Suspense fallback={null}>
        <CosmosScene
          palette={palette}
          lineColor={lineColor}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
        />
      </Suspense>
      {quality === 'high' ? (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            intensity={1.05}
            luminanceThreshold={0.55}
            luminanceSmoothing={0.25}
            radius={0.75}
          />
          <Vignette offset={0.28} darkness={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={0}>
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
