import type { Lesson } from '../types';
import { historyOfTamilAstrology } from './history-of-tamil-astrology';
import { howNameNumerologyWorks } from './how-name-numerology-works';
import { nineGrahas } from './nine-grahas';
import { rasiAndNakshatra } from './rasi-and-nakshatra';
import { whatIsJosiyam } from './what-is-josiyam';

/** Every lesson, sorted by its reading order. Add a lesson by creating a file and listing it here. */
export const LESSONS: readonly Lesson[] = [
  whatIsJosiyam,
  historyOfTamilAstrology,
  nineGrahas,
  rasiAndNakshatra,
  howNameNumerologyWorks,
].sort((a, b) => a.order - b.order);
