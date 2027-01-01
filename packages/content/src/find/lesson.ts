import { createRegistry } from '@naazhi/core';
import { LESSONS } from '../generated/lessons';
import type { Lesson } from '../types';

const registry = createRegistry(LESSONS.map((l) => ({ ...l, id: l.slug })));
export const findLesson = (slug: string): Lesson | undefined => registry.find(slug);
