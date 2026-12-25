'use client';

import type { GrahaId } from '@naazhi/core';
import { Line } from '@react-three/drei';
import { useMemo } from 'react';
import type { GrahaLayout } from '../layout';

function circle(radius: number, segments = 256): [number, number, number][] {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return [Math.cos(a) * radius, 0, Math.sin(a) * radius];
  });
}

export function Orbits({
  layouts,
  highlighted,
  color,
}: {
  layouts: readonly [GrahaId, GrahaLayout][];
  highlighted: GrahaId | null;
  color: string;
}) {
  // Rahu and Kethu share one path; draw it once.
  const unique = useMemo(() => {
    const seen = new Set<number>();
    return layouts.filter(([, l]) => (seen.has(l.orbit) ? false : (seen.add(l.orbit), true)));
  }, [layouts]);

  return (
    <group>
      {unique.map(([id, l]) => {
        const active =
          highlighted === id ||
          (highlighted !== null &&
            layouts.some(([other, ol]) => other === highlighted && ol.orbit === l.orbit));
        return (
          <group key={id} rotation={[l.tilt, 0, 0]}>
            <Line
              points={circle(l.orbit)}
              color={color}
              lineWidth={active ? 1.6 : 0.8}
              transparent
              opacity={active ? 0.7 : l.kind === 'shadow' ? 0.12 : 0.18}
              dashed={l.kind === 'shadow'}
              dashSize={0.35}
              gapSize={0.25}
              depthWrite={false}
            />
          </group>
        );
      })}
    </group>
  );
}
