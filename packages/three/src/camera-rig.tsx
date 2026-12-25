'use client';

import type { GrahaId } from '@naazhi/core';
import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import { Vector3 } from 'three';
import { LAYOUT, SUN_SIZE } from './layout';
import { positionOf } from './positions';
import { useCosmos, type CosmosShot } from './store';

type Shot = { pos: [number, number, number]; look: [number, number, number] };

const SHOTS: Record<CosmosShot, Shot> = {
  hero: { pos: [0, 3.2, 27], look: [0, 0.4, 0] },
  grahas: { pos: [0, 12.5, 18], look: [0, -1.5, 0] },
  zodiac: { pos: [0, 36, 10], look: [0, 0, 0] },
  close: { pos: [6, 1.6, 12], look: [0, 0, 0] },
  wide: { pos: [-8, 9, 32], look: [0, 0, 0] },
  calm: { pos: [0, 4, 44], look: [0, -3, 0] },
};

/** Landscape screens put the Sun to the right of the text; portrait screens pull back and lift it. */
const LANDSCAPE: Partial<Record<CosmosShot, Shot>> = {
  hero: { pos: [-7, 3.4, 26], look: [-7, 0.6, 0] },
  grahas: { pos: [-5, 12.5, 18], look: [-5, -1.5, 0] },
  close: { pos: [-1, 1.8, 12], look: [-5, 0, 0] },
};
const PORTRAIT: Partial<Record<CosmosShot, Shot>> = {
  hero: { pos: [0, 10, 52], look: [0, -9, 0] },
  grahas: { pos: [0, 24, 34], look: [0, -6, 0] },
  zodiac: { pos: [0, 58, 14], look: [0, 0, 0] },
  close: { pos: [0, 6, 26], look: [0, -5, 0] },
  wide: { pos: [0, 14, 52], look: [0, -4, 0] },
  calm: { pos: [0, 14, 70], look: [0, -9, 0] },
};

function shotFor(shot: CosmosShot, aspect: number): Shot {
  if (aspect < 0.85) return PORTRAIT[shot] ?? SHOTS[shot];
  if (aspect > 1.25) return LANDSCAPE[shot] ?? SHOTS[shot];
  return SHOTS[shot];
}

const tmpOffset = new Vector3();
const UP = new Vector3(0, 1, 0);

function sizeOf(id: GrahaId): number {
  return id === 'suriyan' ? SUN_SIZE : LAYOUT[id].size;
}

/**
 * Moves the camera smoothly between named shots and onto a focused graha. Adds a gentle
 * pointer parallax and a slow orbit tied to scroll progress, unless motion is reduced.
 */
export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const camera = useThree((s) => s.camera);
  const pointer = useThree((s) => s.pointer);
  const size = useThree((s) => s.size);
  const look = useRef(new Vector3(0, 0, 0));
  const desiredPos = useRef(new Vector3());
  const desiredLook = useRef(new Vector3());

  useFrame((_, delta) => {
    const { shot, progress, focus } = useCosmos.getState();
    const dt = Math.min(delta, 0.1);

    if (focus) {
      const p = positionOf(focus);
      const portrait = size.width < size.height;
      const distance = (sizeOf(focus) * 8 + 3.2) * (portrait ? 1.7 : 1);
      if (focus === 'suriyan') {
        tmpOffset.set(0.4, 0.25, 1).normalize();
      } else {
        tmpOffset.copy(p).setY(0).normalize().applyAxisAngle(UP, 0.95);
      }
      desiredPos.current
        .copy(p)
        .addScaledVector(tmpOffset, distance)
        .addScaledVector(UP, distance * 0.28);
      desiredLook.current.copy(p);
    } else {
      const s = shotFor(shot, size.width / Math.max(size.height, 1));
      desiredPos.current.set(...s.pos);
      desiredLook.current.set(...s.look);
      if (!reducedMotion) {
        desiredPos.current.applyAxisAngle(UP, progress * 0.7);
        desiredPos.current.x += pointer.x * 1.2;
        desiredPos.current.y += pointer.y * 0.8;
      }
    }

    const k = 1 - Math.exp(-dt * (reducedMotion ? 6 : focus ? 2.4 : 1.8));
    camera.position.lerp(desiredPos.current, k);
    look.current.lerp(desiredLook.current, k);
    camera.lookAt(look.current);
  });

  return null;
}
