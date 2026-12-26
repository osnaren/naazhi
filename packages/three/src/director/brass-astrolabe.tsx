'use client';

import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import {
  Color,
  CylinderGeometry,
  type Group,
  LatheGeometry,
  MeshStandardMaterial,
  TorusGeometry,
  Vector2,
} from 'three';
import type { SceneRig } from './rig';
import { createSanctumEnvironment } from './sanctum-env';

/**
 * Act III Instrument: Procedural Nachiarkoil Brass Astrolabe & Copper Naazhi Water Bowl.
 *
 * Concentric rings represent the three Tamil sky measures:
 *   - Outer ring: 60 Naazhigai (24-minute divisions of one Tamil day)
 *   - Middle ring: 27 Nakshatra star beads
 *   - Inner ring: 12 Rasi sidereal houses around a lathed copper Naazhi Vattil water clock
 *
 * Uses a procedural warm-sanctum PMREM environment map so the brass gleams with zero `.hdr` bytes.
 */
export function BrassAstrolabe3D({ rigRef }: { rigRef: RefObject<SceneRig> }) {
  const gl = useThree((s) => s.gl);
  const root = useRef<Group>(null);
  const naazhiRing = useRef<Group>(null);
  const starRing = useRef<Group>(null);

  const envMap = useMemo(() => createSanctumEnvironment(gl), [gl]);
  useEffect(() => () => envMap.dispose(), [envMap]);

  const materials = useMemo(() => {
    const brass = new MeshStandardMaterial({
      color: new Color('#d39c44'),
      metalness: 0.92,
      roughness: 0.22,
      envMap,
      envMapIntensity: 1.5,
    });
    const goldLeaf = new MeshStandardMaterial({
      color: new Color('#f2cb72'),
      metalness: 0.95,
      roughness: 0.16,
      envMap,
      envMapIntensity: 1.75,
    });
    const copper = new MeshStandardMaterial({
      color: new Color('#b5623c'),
      metalness: 0.88,
      roughness: 0.28,
      envMap,
      envMapIntensity: 1.35,
    });
    return { brass, goldLeaf, copper };
  }, [envMap]);

  useEffect(
    () => () => {
      materials.brass.dispose();
      materials.goldLeaf.dispose();
      materials.copper.dispose();
    },
    [materials],
  );

  // Turned copper Naazhi Vattil (traditional perforated water clock bowl) profile
  const bowlGeo = useMemo(() => {
    const pts = [
      new Vector2(0.05, -0.22),
      new Vector2(0.24, -0.21),
      new Vector2(0.42, -0.1),
      new Vector2(0.48, 0.08),
      new Vector2(0.51, 0.15),
      new Vector2(0.46, 0.15),
      new Vector2(0.41, 0.04),
      new Vector2(0.22, -0.16),
      new Vector2(0.05, -0.17),
    ];
    return new LatheGeometry(pts, 48);
  }, []);

  const ringGeos = useMemo(() => {
    const outer = new TorusGeometry(1.72, 0.042, 20, 96);
    const middle = new TorusGeometry(1.32, 0.024, 16, 84);
    const inner = new TorusGeometry(0.92, 0.02, 16, 64);
    const tickMajor = new CylinderGeometry(0.012, 0.012, 0.16, 6);
    const tickMinor = new CylinderGeometry(0.007, 0.007, 0.09, 6);
    return { outer, middle, inner, tickMajor, tickMinor };
  }, []);

  useEffect(
    () => () => {
      bowlGeo.dispose();
      ringGeos.outer.dispose();
      ringGeos.middle.dispose();
      ringGeos.inner.dispose();
      ringGeos.tickMajor.dispose();
      ringGeos.tickMinor.dispose();
    },
    [bowlGeo, ringGeos],
  );

  const ticks60 = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);
  const stars27 = useMemo(() => Array.from({ length: 27 }, (_, i) => i), []);

  useFrame((_, dt) => {
    const r = rigRef.current;
    if (!root.current || !r) return;

    const opacity = r.astrolabeOpacity;
    const visible = opacity > 0.005;
    root.current.visible = visible;
    if (!visible) return;

    root.current.position.set(r.astrolabeX, r.astrolabeY, 0);
    root.current.scale.setScalar(r.astrolabeScale * (0.86 + 0.14 * opacity));
    root.current.rotation.x = r.astrolabeTilt;

    if (naazhiRing.current) {
      naazhiRing.current.rotation.z = -r.astrolabeAngle;
    }
    if (starRing.current) {
      starRing.current.rotation.z += dt * 0.04;
    }
  });

  return (
    <group ref={root} visible={false}>
      {/* Outer 60-Naazhigai Brass Ring */}
      <group ref={naazhiRing}>
        <mesh geometry={ringGeos.outer} material={materials.brass} />
        {ticks60.map((i) => {
          const major = i % 5 === 0;
          const angle = (i / 60) * Math.PI * 2;
          const radius = major ? 1.61 : 1.645;
          return (
            <mesh
              key={i}
              geometry={major ? ringGeos.tickMajor : ringGeos.tickMinor}
              material={major ? materials.goldLeaf : materials.brass}
              position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0]}
              rotation={[0, 0, angle + Math.PI / 2]}
            />
          );
        })}
      </group>

      {/* Middle 27-Nakshatra Star Ring */}
      <group ref={starRing}>
        <mesh geometry={ringGeos.middle} material={materials.brass} />
        {stars27.map((i) => {
          const angle = (i / 27) * Math.PI * 2;
          return (
            <mesh
              key={i}
              material={materials.goldLeaf}
              position={[Math.cos(angle) * 1.32, Math.sin(angle) * 1.32, 0.03]}
            >
              <sphereGeometry args={[0.026, 8, 8]} />
            </mesh>
          );
        })}
      </group>

      {/* Inner 12-Rasi Ring */}
      <mesh geometry={ringGeos.inner} material={materials.goldLeaf} />

      {/* Central Copper Naazhi Vattil Water Bowl */}
      <mesh
        geometry={bowlGeo}
        material={materials.copper}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, -0.05]}
      />
    </group>
  );
}
