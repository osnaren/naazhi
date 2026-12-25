/**
 * Scene registry. Adding a scene = one module + one line here (and the name in
 * `AmbientScene`). `silence` has no bed: the previous one simply fades out.
 */
import type { AudioGraph } from '../graph/create-graph';
import type { AmbientScene } from '../types';
import type { Bed } from './bed';
import { startCosmos } from './cosmos';
import { startFocus } from './focus';
import { startTemple } from './temple';

export type SceneStarter = (graph: AudioGraph, fadeIn: number) => Bed;

export const SCENES: Readonly<Record<Exclude<AmbientScene, 'silence'>, SceneStarter>> = {
  cosmos: startCosmos,
  focus: startFocus,
  temple: startTemple,
};

export const AMBIENT_SCENES: readonly AmbientScene[] = ['cosmos', 'focus', 'temple', 'silence'];

export function isAmbientScene(value: unknown): value is AmbientScene {
  return typeof value === 'string' && (AMBIENT_SCENES as readonly string[]).includes(value);
}

/** Start the bed for `scene`, or return null for silence. */
export function startScene(graph: AudioGraph, scene: AmbientScene, fadeIn: number): Bed | null {
  return scene === 'silence' ? null : SCENES[scene](graph, fadeIn);
}

export type { Bed } from './bed';
