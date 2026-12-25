import {
  createRegistry,
  type GrahaId,
  type NakshatraId,
  type RasiId,
  type RootNumber,
} from '@naazhi/core';
import { GRAHAS } from './data/grahas';
import { NAKSHATRAS } from './data/nakshatras';
import { NUMBERS } from './data/numbers';
import { RASIS } from './data/rasis';
import { LESSONS } from './lessons';
import type { GrahaContent, Lesson, NakshatraContent, NumberContent, RasiContent } from './types';

export * from './types';
export { GRAHAS, NAKSHATRAS, NUMBERS, RASIS, LESSONS };

const grahaRegistry = createRegistry(GRAHAS);
const rasiRegistry = createRegistry(RASIS);
const nakshatraRegistry = createRegistry(NAKSHATRAS);
const lessonRegistry = createRegistry(LESSONS.map((l) => ({ ...l, id: l.slug })));

export const getGraha = (id: GrahaId): GrahaContent => grahaRegistry.get(id);
export const findGraha = (id: string): GrahaContent | undefined => grahaRegistry.find(id);
export const getRasi = (id: RasiId): RasiContent => rasiRegistry.get(id);
export const getNakshatra = (id: NakshatraId): NakshatraContent => nakshatraRegistry.get(id);
export const getNumber = (n: RootNumber): NumberContent => NUMBERS[n - 1]!;
export const findLesson = (slug: string): Lesson | undefined => lessonRegistry.find(slug);
