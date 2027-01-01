import { createRegistry, type RasiId } from '@naazhi/core';
import { RASIS } from '../generated/rasis';
import type { RasiContent } from '../types';

const registry = createRegistry(RASIS);
export const getRasi = (id: RasiId): RasiContent => registry.get(id);
