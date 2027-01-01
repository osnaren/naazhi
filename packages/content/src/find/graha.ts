import { createRegistry, type GrahaId } from '@naazhi/core';
import { GRAHAS } from '../generated/grahas';
import type { GrahaContent } from '../types';

const registry = createRegistry(GRAHAS);
export const getGraha = (id: GrahaId): GrahaContent => registry.get(id);
export const findGraha = (id: string): GrahaContent | undefined => registry.find(id);
