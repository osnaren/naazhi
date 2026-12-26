'use client';

import { Billboard } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import {
  Color,
  CustomBlending,
  type Group,
  type Mesh,
  OneFactor,
  type ShaderMaterial,
} from 'three';
import { billboardVertex, coronaFragment, flareFragment } from '../shaders/corona';
import { sunFragment, surfaceVertex } from '../shaders/sun';
import type { SceneRig } from './rig';

/**
 * Act I Hero Event: Colossal Surya + sliding Rahu shadow disc + shimmering solar corona +
 * diamond-ring totality flare. Driven smoothly by `rig.dawn` (0 = totality, 1 = full dawn).
 */
export function EclipseDawnStage({ rigRef }: { rigRef: RefObject<SceneRig> }) {
  const group = useRef<Group>(null);
  const sunMesh = useRef<Mesh>(null);
  const rahuMesh = useRef<Mesh>(null);
  const sunMat = useRef<ShaderMaterial>(null);
  const coronaMat = useRef<ShaderMaterial>(null);
  const flareMat = useRef<ShaderMaterial>(null);

  const sunUniforms = useMemo(() => ({ uTime: { value: 0 }, uFade: { value: 1 } }), []);
  const coronaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFade: { value: 1 },
      uScale: { value: 2.1 },
      uColor: { value: new Color('#ff8c34') },
      uRimColor: { value: new Color('#ffd996') },
      uFalloff: { value: 4.1 },
      uStreamers: { value: 0.85 },
      uIntensity: { value: 0.9 },
      uRim: { value: 1.05 },
    }),
    [],
  );
  const flareUniforms = useMemo(
    () => ({
      uFade: { value: 0.9 },
      uColor: { value: new Color('#fff7e3') },
    }),
    [],
  );

  useFrame((state, dt) => {
    const r = rigRef.current;
    if (!group.current || !r) return;

    const opacity = r.eclipseOpacity;
    const visible = opacity > 0.005;
    group.current.visible = visible;
    if (!visible) return;

    const dawn = Math.max(0, Math.min(1, r.dawn));
    group.current.position.set(r.eclipseX, r.eclipseY, 0);
    group.current.scale.setScalar(r.eclipseScale);

    if (sunMesh.current) sunMesh.current.rotation.y += dt * 0.018;
    if (sunMat.current) {
      sunMat.current.uniforms.uTime!.value += dt;
      sunMat.current.uniforms.uFade!.value = opacity;
    }

    if (coronaMat.current) {
      coronaMat.current.uniforms.uTime!.value += dt;
      coronaMat.current.uniforms.uFade!.value = opacity;
      // At totality, longer pearly streamers; at full dawn, warm tight solar glow
      coronaMat.current.uniforms.uStreamers!.value = 0.95 - dawn * 0.6;
      coronaMat.current.uniforms.uFalloff!.value = 3.8 + dawn * 1.9;
      coronaMat.current.uniforms.uIntensity!.value = 0.78 + dawn * 0.32;
    }

    if (rahuMesh.current) {
      // Smoothly slide Rahu's obsidian shadow off the upper-right limb of Surya
      const slide = dawn * 2.25;
      rahuMesh.current.position.set(slide * 0.96, slide * 0.34, 0.24);
      rahuMesh.current.visible = dawn < 0.96;
    }

    if (flareMat.current) {
      // Diamond-ring glint peaks near totality and melts gracefully into dawn light
      const peak = Math.max(0, 1 - Math.abs(dawn - 0.14) / 0.32);
      const pulse = 0.88 + 0.12 * Math.sin(state.clock.elapsedTime * 1.6);
      flareMat.current.uniforms.uFade!.value = opacity * peak * pulse;
    }
  });

  return (
    <group ref={group}>
      <Billboard>
        <mesh renderOrder={-1}>
          <planeGeometry args={[4.2, 4.2]} />
          <shaderMaterial
            ref={coronaMat}
            vertexShader={billboardVertex}
            fragmentShader={coronaFragment}
            uniforms={coronaUniforms}
            blending={CustomBlending}
            blendSrc={OneFactor}
            blendDst={OneFactor}
            blendSrcAlpha={OneFactor}
            blendDstAlpha={OneFactor}
            transparent
            depthWrite={false}
          />
        </mesh>
      </Billboard>

      <mesh ref={sunMesh}>
        <sphereGeometry args={[1, 96, 48]} />
        <shaderMaterial
          ref={sunMat}
          vertexShader={surfaceVertex}
          fragmentShader={sunFragment}
          uniforms={sunUniforms}
          transparent
        />
      </mesh>

      {/* Rahu shadow sphere: slightly larger than Surya in Z-perspective so totality seals cleanly */}
      <mesh ref={rahuMesh} position={[0, 0, 0.24]}>
        <sphereGeometry args={[0.985, 64, 32]} />
        <meshBasicMaterial color="#050406" />
      </mesh>

      {/* Diamond-ring totality glint perched right on the sunlit upper-left crescent horn */}
      <Billboard position={[-0.46, 0.86, 0.42]}>
        <mesh renderOrder={2}>
          <planeGeometry args={[0.92, 0.92]} />
          <shaderMaterial
            ref={flareMat}
            vertexShader={billboardVertex}
            fragmentShader={flareFragment}
            uniforms={flareUniforms}
            blending={CustomBlending}
            blendSrc={OneFactor}
            blendDst={OneFactor}
            blendSrcAlpha={OneFactor}
            blendDstAlpha={OneFactor}
            transparent
            depthTest={false}
            depthWrite={false}
          />
        </mesh>
      </Billboard>
    </group>
  );
}
