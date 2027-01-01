import { PHASES } from '../generated/roadmap';
import type { Phase } from '../types';

/** Roadmap phases in order. */
export const getPhases = (): readonly Phase[] => PHASES;
