'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, type ShaderMaterial } from 'three';
import { starsFragment, starsVertex } from '../shaders/stars';

const STAR_TINTS: readonly [number, number, number][] = [
  [1, 1, 1],
  [0.78, 0.85, 1],
  [1, 0.9, 0.72],
  [1, 0.8, 0.62],
  [0.85, 0.82, 1],
];

/** Deterministic pseudo random so the sky looks the same on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function Starfield({ count = 7000, timeScale = 1 }: { count?: number; timeScale?: number }) {
  const material = useRef<ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const geometry = useMemo(() => {
    const rand = mulberry32(27);
    const pos = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const phase = new Float32Array(count);
    const color = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 70 + rand() * 160;
      const theta = rand() * Math.PI * 2;
      // Concentrate stars toward a galactic band for a Milky Way feel.
      const band = (rand() - 0.5) * (rand() < 0.55 ? 0.5 : 2);
      const phi = Math.acos(Math.max(-1, Math.min(1, band)));
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.9;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      size[i] = 0.5 + Math.pow(rand(), 6) * 5.5;
      phase[i] = rand();
      const tint = STAR_TINTS[Math.floor(rand() * STAR_TINTS.length)]!;
      color.set(tint, i * 3);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aSize', new BufferAttribute(size, 1));
    g.setAttribute('aPhase', new BufferAttribute(phase, 1));
    g.setAttribute('aColor', new BufferAttribute(color, 3));
    return g;
  }, [count]);

  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixelRatio: { value: 1 } }), []);

  useFrame((_, delta) => {
    if (!material.current) return;
    uniforms.uTime.value += delta * Math.max(timeScale, 0.15);
    uniforms.uPixelRatio.value = dpr;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={starsVertex}
        fragmentShader={starsFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
