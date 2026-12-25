'use client';

import { GRAHA_IDS, type GrahaId } from '@naazhi/core';
import type { ThreeEvent } from '@react-three/fiber';
import { useCallback, useMemo } from 'react';
import { CameraRig } from './camera-rig';
import { LAYOUT, SUN_SIZE, type GrahaPalette } from './layout';
import { Nebula } from './objects/nebula';
import { Orbits } from './objects/orbits';
import { Planet } from './objects/planet';
import { Starfield } from './objects/starfield';
import { Sun } from './objects/sun';
import { ZodiacRing } from './objects/zodiac-ring';
import { useCosmos } from './store';

export interface CosmosSceneProps {
  palette: Readonly<Record<GrahaId, GrahaPalette>>;
  /** Line colour for orbits and the zodiac ring (theme gold). */
  lineColor: string;
  reducedMotion: boolean;
  onSelect?: (id: GrahaId) => void;
}

const ORBITING = GRAHA_IDS.filter((id): id is Exclude<GrahaId, 'suriyan'> => id !== 'suriyan');

export function CosmosScene({ palette, lineColor, reducedMotion, onSelect }: CosmosSceneProps) {
  const focus = useCosmos((s) => s.focus);
  const hovered = useCosmos((s) => s.hovered);
  const quality = useCosmos((s) => s.quality);
  const nakshatra = useCosmos((s) => s.nakshatra);
  const baseScale = useCosmos((s) => s.timeScale);
  const setHovered = useCosmos((s) => s.setHovered);
  const timeScale = reducedMotion ? baseScale * 0.12 : baseScale;

  const layouts = useMemo(
    () => ORBITING.map((id) => [id, LAYOUT[id]] as [GrahaId, (typeof LAYOUT)[typeof id]]),
    [],
  );

  const hover = useCallback(
    (id: GrahaId | null, e?: ThreeEvent<PointerEvent>) => {
      document.body.style.cursor = id ? 'pointer' : '';
      setHovered(id, e ? { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY } : undefined);
    },
    [setHovered],
  );

  const select = useCallback((id: GrahaId) => onSelect?.(id), [onSelect]);
  const highlight = hovered ?? focus;

  return (
    <>
      <CameraRig reducedMotion={reducedMotion} />
      <Nebula />
      <Starfield count={quality === 'high' ? 7000 : 2500} timeScale={timeScale} />
      <ambientLight intensity={0.08} />
      <Sun
        size={SUN_SIZE}
        timeScale={timeScale}
        onSelect={(e) => {
          e.stopPropagation();
          select('suriyan');
        }}
        onHover={(e) => hover(e ? 'suriyan' : null, e ?? undefined)}
      />
      <Orbits layouts={layouts} highlighted={highlight} color={lineColor} />
      {layouts.map(([id, layout], i) => (
        <Planet
          key={id}
          id={id}
          layout={layout}
          base={palette[id].base}
          glow={palette[id].glow}
          seed={i * 1.37 + 0.5}
          timeScale={timeScale}
          highlighted={highlight === id}
          onSelect={select}
          onHover={hover}
        />
      ))}
      <ZodiacRing color={lineColor} active={nakshatra} timeScale={timeScale} />
    </>
  );
}
