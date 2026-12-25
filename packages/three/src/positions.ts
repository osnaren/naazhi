import type { GrahaId } from '@naazhi/core';
import { Vector3 } from 'three';

/** Live world positions of each graha, written every frame by the planets, read by the camera. */
export const grahaPositions = new Map<GrahaId, Vector3>([['suriyan', new Vector3(0, 0, 0)]]);

export function positionOf(id: GrahaId): Vector3 {
  let v = grahaPositions.get(id);
  if (!v) {
    v = new Vector3();
    grahaPositions.set(id, v);
  }
  return v;
}
