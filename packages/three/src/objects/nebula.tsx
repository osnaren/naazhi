'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { BackSide, Color } from 'three';
import { nebulaFragment } from '../shaders/stars';

const vertex = /* glsl */ `
varying vec3 vLocal;
void main() {
  vLocal = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export function Nebula() {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uA: { value: new Color('#1b1850') },
      uB: { value: new Color('#3a2a7a') },
      uC: { value: new Color('#c79a4a') },
    }),
    [],
  );
  useFrame((_, delta) => {
    uniforms.uTime.value += delta;
  });
  return (
    <mesh renderOrder={-10}>
      <sphereGeometry args={[400, 48, 32]} />
      <shaderMaterial
        vertexShader={vertex}
        fragmentShader={nebulaFragment}
        uniforms={uniforms}
        side={BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
