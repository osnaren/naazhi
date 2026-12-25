'use client';

import { Line } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Group,
  type ShaderMaterial,
} from 'three';
import { ZODIAC_RADIUS } from '../layout';

const ringVertex = /* glsl */ `
attribute float aIndex;
uniform float uTime;
uniform float uActive;
uniform float uPixelRatio;
varying float vGlow;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float lit = 1.0 - step(0.5, abs(aIndex - uActive));
  vGlow = 0.55 + 0.45 * sin(uTime * 0.9 + aIndex * 1.7) + lit * 2.5;
  gl_PointSize = (6.0 + lit * 10.0) * uPixelRatio * (90.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

const ringFragment = /* glsl */ `
uniform vec3 uColor;
varying float vGlow;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 2.0) + pow(a, 8.0) * 1.5;
  gl_FragColor = vec4(uColor * (0.8 + vGlow), a * min(vGlow, 1.4));
}
`;

function arc(radius: number, from: number, to: number, segments = 64): [number, number, number][] {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / segments;
    return [Math.cos(a) * radius, 0, Math.sin(a) * radius];
  });
}

/**
 * The sidereal zodiac: an outer band split into 12 rasis of 30 degrees, with the 27 nakshatras
 * as glowing star markers every 13°20′. `active` lights one nakshatra.
 */
export function ZodiacRing({
  color,
  active,
  timeScale,
}: {
  color: string;
  active: number | null;
  timeScale: number;
}) {
  const group = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const inner = ZODIAC_RADIUS;
  const outer = ZODIAC_RADIUS + 1.1;

  const stars = useMemo(() => {
    const pos = new Float32Array(27 * 3);
    const idx = new Float32Array(27);
    for (let i = 0; i < 27; i++) {
      const a = ((i + 0.5) / 27) * Math.PI * 2;
      const r = (inner + outer) / 2;
      pos.set([Math.cos(a) * r, 0, Math.sin(a) * r], i * 3);
      idx[i] = i;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aIndex', new BufferAttribute(idx, 1));
    return g;
  }, [inner, outer]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActive: { value: -10 },
      uPixelRatio: { value: 1 },
      uColor: { value: new Color(color) },
    }),
    [color],
  );

  const ticks = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return [
          [Math.cos(a) * (inner - 0.3), 0, Math.sin(a) * (inner - 0.3)],
          [Math.cos(a) * (outer + 0.3), 0, Math.sin(a) * (outer + 0.3)],
        ] as [number, number, number][];
      }),
    [inner, outer],
  );

  useFrame((state, delta) => {
    uniforms.uTime.value += delta;
    uniforms.uActive.value = active ?? -10;
    uniforms.uPixelRatio.value = state.viewport.dpr;
    if (group.current) group.current.rotation.y -= delta * 0.004 * timeScale;
  });

  return (
    <group ref={group}>
      <Line
        points={arc(inner, 0, Math.PI * 2, 360)}
        color={color}
        lineWidth={0.8}
        transparent
        opacity={0.28}
      />
      <Line
        points={arc(outer, 0, Math.PI * 2, 360)}
        color={color}
        lineWidth={0.8}
        transparent
        opacity={0.28}
      />
      {ticks.map((points, i) => (
        <Line key={i} points={points} color={color} lineWidth={0.6} transparent opacity={0.22} />
      ))}
      <points geometry={stars}>
        <shaderMaterial
          ref={material}
          vertexShader={ringVertex}
          fragmentShader={ringFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
