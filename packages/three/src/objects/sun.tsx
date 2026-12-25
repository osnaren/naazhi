'use client';

import { Billboard } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useMemo } from 'react';
import { AdditiveBlending, Color } from 'three';
import { coronaFragment, coronaVertex, sunFragment, sunVertex } from '../shaders/sun';

export interface SunProps {
  size: number;
  timeScale: number;
  onSelect?: (e: ThreeEvent<MouseEvent>) => void;
  onHover?: (e: ThreeEvent<PointerEvent> | null) => void;
}

export function Sun({ size, timeScale, onSelect, onHover }: SunProps) {
  const surface = useMemo(
    () => ({
      uTime: { value: 0 },
      uCore: { value: new Color('#ffb347') },
      uHot: { value: new Color('#fff1c9') },
      uEdge: { value: new Color('#c2410c') },
    }),
    [],
  );
  const corona = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new Color('#ffb85c') },
      uInner: { value: 0.34 },
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = delta * Math.max(timeScale, 0.2);
    surface.uTime.value += dt;
    corona.uTime.value += dt;
  });

  return (
    <group>
      <mesh
        onClick={onSelect}
        onPointerOver={(e) => onHover?.(e)}
        onPointerOut={() => onHover?.(null)}
      >
        <sphereGeometry args={[size, 96, 64]} />
        <shaderMaterial
          vertexShader={sunVertex}
          fragmentShader={sunFragment}
          uniforms={surface}
          toneMapped={false}
        />
      </mesh>
      <Billboard>
        <mesh>
          <planeGeometry args={[size * 6, size * 6]} />
          <shaderMaterial
            vertexShader={coronaVertex}
            fragmentShader={coronaFragment}
            uniforms={corona}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
      </Billboard>
      <pointLight intensity={2} distance={60} color="#ffd9a0" />
    </group>
  );
}
