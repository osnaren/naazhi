import { createRegistry, type NakshatraId } from '@naazhi/core';
import { NAKSHATRAS } from '../generated/nakshatras';
import type { NakshatraContent } from '../types';

const registry = createRegistry(NAKSHATRAS);
export const getNakshatra = (id: NakshatraId): NakshatraContent => registry.get(id);
