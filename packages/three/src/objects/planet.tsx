'use client';

import type { GrahaId } from '@naazhi/core';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { Color, DoubleSide, type Group, type Mesh } from 'three';
import type { GrahaLayout } from '../layout';
import { positionOf } from '../positions';
import { planetFragment, planetVertex, ringFragment } from '../shaders/planet';

const KIND_INDEX = { rocky: 0, gas: 1, moon: 2, veiled: 3, shadow: 4 } as const;

export interface PlanetProps {
  id: GrahaId;
  layout: GrahaLayout;
  base: string;
  glow: string;
  seed: number;
  timeScale: number;
  highlighted: boolean;
  onSelect?: (id: GrahaId, e: ThreeEvent<MouseEvent>) => void;
  onHover?: (id: GrahaId | null, e?: ThreeEvent<PointerEvent>) => void;
}

/** A graha on its orbit: shader surface, atmosphere rim, optional ring, hover and select. */
export function Planet({
  id,
  layout,
  base,
  glow,
  seed,
  timeScale,
  highlighted,
  onSelect,
  onHover,
}: PlanetProps) {
  const orbit = useRef<Group>(null);
  const body = useRef<Mesh>(null);
  const angle = useRef(layout.phase);
  const world = positionOf(id);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSeed: { value: seed },
      uKind: { value: KIND_INDEX[layout.kind] },
      uBase: { value: new Color(base) },
      uGlow: { value: new Color(glow) },
      uHighlight: { value: 0 },
    }),
    [seed, layout.kind, base, glow],
  );

  const ringUniforms = useMemo(
    () => ({
      uBase: { value: new Color(base).lerp(new Color('#fff4dc'), 0.35) },
      uInner: { value: layout.size * 1.35 },
      uOuter: { value: layout.size * 2.3 },
    }),
    [base, layout.size],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    angle.current += dt * layout.speed * timeScale;
    uniforms.uTime.value += dt * Math.max(timeScale, 0.2);
    const target = highlighted ? 1 : 0;
    uniforms.uHighlight.value += (target - uniforms.uHighlight.value) * (1 - Math.exp(-dt * 4));
    if (orbit.current) orbit.current.rotation.y = angle.current;
    if (body.current) {
      body.current.rotation.y += dt * 0.15 * Math.max(timeScale, 0.2);
      body.current.getWorldPosition(world);
    }
  });

  return (
    <group rotation={[layout.tilt, 0, 0]}>
      <group ref={orbit}>
        <group position={[layout.orbit, 0, 0]}>
          <mesh
            ref={body}
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(id, e);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover?.(id, e);
            }}
            onPointerOut={() => onHover?.(null)}
          >
            <sphereGeometry args={[layout.size, 64, 48]} />
            <shaderMaterial
              vertexShader={planetVertex}
              fragmentShader={planetFragment}
              uniforms={uniforms}
            />
          </mesh>
          {/* A larger invisible sphere makes small planets easy to tap. */}
          <mesh
            visible={false}
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(id, e);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              onHover?.(id, e);
            }}
            onPointerOut={() => onHover?.(null)}
          >
            <sphereGeometry args={[Math.max(layout.size * 1.8, 0.7), 12, 8]} />
          </mesh>
          {layout.ring && (
            <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
              <ringGeometry args={[layout.size * 1.35, layout.size * 2.3, 128, 1]} />
              <shaderMaterial
                vertexShader={planetVertex}
                fragmentShader={ringFragment}
                uniforms={ringUniforms}
                transparent
                side={DoubleSide}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}
