import { resolveLocalTime } from './civil-time';
import type { LocalBirth } from './natal';

export interface PrivateRecordStorage {
  read(key: string): Promise<string | null>;
  write(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}
export type BirthRecord = LocalBirth & { readonly fold?: 'earlier' | 'later' };

function key(id: string) {
  if (
    typeof id !== 'string' ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)
  )
    throw new RangeError('Expected a random UUID');
  return id;
}

function validate({ day, time, timeZone, coords: { lat, lon }, fold }: BirthRecord): BirthRecord {
  if (
    typeof day !== 'string' ||
    typeof time !== 'string' ||
    typeof timeZone !== 'string' ||
    !timeZone ||
    timeZone.length > 80 ||
    !Number.isFinite(lat) ||
    Math.abs(lat) >= 90 ||
    !Number.isFinite(lon) ||
    Math.abs(lon) > 180
  )
    throw new RangeError('Invalid birth record');
  const { kind } = resolveLocalTime(day, time, timeZone);
  if (
    kind === 'nonexistent' ||
    (kind === 'ambiguous' ? fold !== 'earlier' && fold !== 'later' : fold !== undefined)
  )
    throw new RangeError('Unresolved local time');
  return { day, time, timeZone, coords: { lat, lon }, ...(fold ? { fold } : {}) };
}

export function birthRecordStore(storage: PrivateRecordStorage) {
  return {
    async save(id: string, birth: BirthRecord) {
      await storage.write(key(id), JSON.stringify({ version: 1, birth: validate(birth) }));
    },
    async load(id: string) {
      const value = await storage.read(key(id));
      if (value === null) return null;
      try {
        const parsed = JSON.parse(value);
        if (parsed.version === 1) return validate(parsed.birth);
      } catch {
        // Never expose private parser input in diagnostic messages.
      }
      throw new Error('Unreadable birth record');
    },
    async remove(id: string) {
      await storage.remove(key(id));
    },
  };
}
