/**
 * Scene registry. Adding a scene = one module + one line here (and the name in
 * `AmbientScene`). `silence` has no bed: the previous one simply fades out.
 */
import type { AudioGraph } from '../graph/create-graph';
import type { AmbientScene } from '../types';
import type { Bed } from './bed';
import { startCosmos } from './cosmos';
import { startFocus } from './focus';
import { startHamsadhwani, startKalyani, startMohanam } from './raga';
import { startRiver } from './river';
import { startTemple } from './temple';

export type SceneStarter = (graph: AudioGraph, fadeIn: number) => Bed;

export const SCENES: Readonly<Record<Exclude<AmbientScene, 'silence'>, SceneStarter>> = {
  river: startRiver,
  cosmos: startCosmos,
  mohanam: startMohanam,
  kalyani: startKalyani,
  hamsadhwani: startHamsadhwani,
  temple: startTemple,
  focus: startFocus,
};

export const AMBIENT_SCENES: readonly AmbientScene[] = [
  'river',
  'cosmos',
  'mohanam',
  'kalyani',
  'hamsadhwani',
  'temple',
  'focus',
  'silence',
];

export interface SoundscapeTrackInfo {
  readonly id: Exclude<AmbientScene, 'silence'>;
  readonly nameEn: string;
  readonly nameTa: string;
  readonly moodEn: string;
  readonly moodTa: string;
}

/** Bilingual metadata catalog for the Naazhi Carnatic & Ethereal Soundscape Player. */
export const SOUNDSCAPE_TRACKS: readonly SoundscapeTrackInfo[] = [
  {
    id: 'river',
    nameEn: 'Kaveri steps',
    nameTa: 'காவிரிப் படித்துறை',
    moodEn: 'Slow water on stone, one far bell',
    moodTa: 'படிகளில் நீரலை, தூரத்து மணி',
  },
  {
    id: 'mohanam',
    nameEn: 'Mohanam at dawn',
    nameTa: 'வைகறை மோகனம்',
    moodEn: 'Flute and veena',
    moodTa: 'புல்லாங்குழலும் வீணையும்',
  },
  {
    id: 'kalyani',
    nameEn: 'Kalyani by starlight',
    nameTa: 'விண்மீன் கல்யாணி',
    moodEn: 'High, clear strings',
    moodTa: 'உயர்ந்த, தெளிந்த நாதம்',
  },
  {
    id: 'hamsadhwani',
    nameEn: 'Hamsadhwani',
    nameTa: 'ஹம்சத்வனி',
    moodEn: 'A veena in the morning',
    moodTa: 'காலை வீணை',
  },
  {
    id: 'temple',
    nameEn: 'Inside the temple',
    nameTa: 'கோயிலுக்குள்',
    moodEn: 'Tanpura in a stone hall, a bronze bell',
    moodTa: 'கல் மண்டபத் தம்புரா, தூரத்து மணி',
  },
  {
    id: 'cosmos',
    nameEn: 'Night sky',
    nameTa: 'இரவு வானம்',
    moodEn: 'A low tanpura and small chimes',
    moodTa: 'தம்புராவும் சிறு மணிகளும்',
  },
  {
    id: 'focus',
    nameEn: 'For reading',
    nameTa: 'படிக்கும் நேரம்',
    moodEn: 'One quiet, low note',
    moodTa: 'ஒரே மெல்லிய நாதம்',
  },
];

export function isAmbientScene(value: unknown): value is AmbientScene {
  return typeof value === 'string' && (AMBIENT_SCENES as readonly string[]).includes(value);
}

/** Start the bed for `scene`, or return null for silence. */
export function startScene(graph: AudioGraph, scene: AmbientScene, fadeIn: number): Bed | null {
  return scene === 'silence' ? null : SCENES[scene](graph, fadeIn);
}

export type { Bed } from './bed';
