'use client';

import { PerspectiveCamera } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import { type DirectionalLight, type Group, type PerspectiveCamera as Cam } from 'three';
import { GrahaBody, LIGHT_DIR } from '../bodies';
import { BrassAstrolabe3D } from './brass-astrolabe';
import { EclipseDawnStage } from './eclipse-dawn';
import { copyRig, dampRig } from './rig';
import { SanctumAtmosphere } from './sanctum-atmosphere';
import { useDirectorStore } from './store';

/**
 * Full-viewport cinematic director rendered inside the site's single shared WebGL canvas.
 * Orchestrates Act I (Eclipse -> First Light), Act II (Foreground Graha Colour Worlds),
 * Act III (Brass 60-Naazhigai Astrolabe), and golden Sanctum Atmosphere with zero React
 * re-renders per scroll frame.
 */
export function DirectorScene() {
  const graha = useDirectorStore((s) => s.graha);
  const lightColor = useDirectorStore((s) => s.lightColor);
  const reducedMotion = useDirectorStore((s) => s.reducedMotion);

  const camRef = useRef<Cam>(null);
  const lightRef = useRef<DirectionalLight>(null);
  const grahaGroup = useRef<Group>(null);

  const rigCurrentRef = useRef(useDirectorStore.getState().rig.current);
  const grahaFadeRef = useRef(0);
  const dynamicLightDir = useRef(LIGHT_DIR.clone());

  useFrame((_, rawDt) => {
    const state = useDirectorStore.getState();
    const { current, target } = state.rig;
    rigCurrentRef.current = current;

    if (state.reducedMotion) {
      copyRig(current, target);
    } else {
      dampRig(current, target, rawDt, 7);
    }

    if (camRef.current) {
      camRef.current.position.set(current.cameraX, current.cameraY, current.cameraZ);
      camRef.current.lookAt(current.lookAtX, current.lookAtY, current.lookAtZ);
    }

    dynamicLightDir.current.set(current.lightX, current.lightY, current.lightZ).normalize();
    if (lightRef.current) {
      lightRef.current.position.set(current.lightX, current.lightY, current.lightZ);
      lightRef.current.intensity = current.lightIntensity;
    }

    grahaFadeRef.current = current.grahaOpacity;
    if (grahaGroup.current) {
      const visible = current.grahaOpacity > 0.005;
      grahaGroup.current.visible = visible;
      if (visible) {
        grahaGroup.current.position.set(current.grahaX, current.grahaY, current.grahaZ);
        grahaGroup.current.scale.setScalar(current.grahaScale);
        grahaGroup.current.rotation.y = current.grahaYaw;
      }
    }
  });

  return (
    <>
      <PerspectiveCamera
        ref={camRef}
        makeDefault
        fov={28}
        position={[0, 0, 7.4]}
        near={0.1}
        far={120}
      />
      <ambientLight intensity={0.04} color="#f5e2bc" />
      <directionalLight ref={lightRef} position={[-6, 3.4, 7]} color={lightColor} intensity={3.2} />

      <SanctumAtmosphere rigRef={rigCurrentRef} reducedMotion={reducedMotion} />
      <EclipseDawnStage rigRef={rigCurrentRef} />

      <group ref={grahaGroup} visible={false}>
        <Suspense fallback={null}>
          <GrahaBody key={graha} id={graha} fade={grahaFadeRef} lightDir={dynamicLightDir} />
        </Suspense>
      </group>

      <BrassAstrolabe3D rigRef={rigCurrentRef} />
    </>
  );
}
