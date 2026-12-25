import type { GrahaId } from '@naazhi/core';
import { create } from 'zustand';

/** Named camera framings. Pages pick one; scroll stories move between them. */
export type CosmosShot = 'hero' | 'grahas' | 'zodiac' | 'close' | 'wide' | 'calm';

export type CosmosQuality = 'high' | 'low';

interface CosmosState {
  shot: CosmosShot;
  /** 0..1 progress within the current shot, for scroll-scrubbed drift. */
  progress: number;
  /** A graha the camera should fly to, or null. */
  focus: GrahaId | null;
  hovered: GrahaId | null;
  /** Pointer position in CSS pixels for the hover label. */
  pointer: { x: number; y: number };
  /** Highlight a nakshatra on the zodiac ring (0..26), or null. */
  nakshatra: number | null;
  quality: CosmosQuality;
  /** Multiplies orbital speed; 0 freezes the sky. */
  timeScale: number;
  setShot: (shot: CosmosShot, progress?: number) => void;
  setProgress: (progress: number) => void;
  setFocus: (focus: GrahaId | null) => void;
  setHovered: (hovered: GrahaId | null, pointer?: { x: number; y: number }) => void;
  setNakshatra: (index: number | null) => void;
  setQuality: (quality: CosmosQuality) => void;
  setTimeScale: (timeScale: number) => void;
}

/** Shared state between the 3D scene and the DOM (scroll stories, results, hover labels). */
export const useCosmos = create<CosmosState>((set) => ({
  shot: 'hero',
  progress: 0,
  focus: null,
  hovered: null,
  pointer: { x: 0, y: 0 },
  nakshatra: null,
  quality: 'high',
  timeScale: 1,
  setShot: (shot, progress = 0) => set({ shot, progress }),
  setProgress: (progress) => set({ progress }),
  setFocus: (focus) => set({ focus }),
  setHovered: (hovered, pointer) => set((s) => ({ hovered, pointer: pointer ?? s.pointer })),
  setNakshatra: (nakshatra) => set({ nakshatra }),
  setQuality: (quality) => set({ quality }),
  setTimeScale: (timeScale) => set({ timeScale }),
}));
