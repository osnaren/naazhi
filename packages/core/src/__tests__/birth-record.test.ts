import { expect, it } from 'vitest';
import { birthRecordStore, type PrivateRecordStorage } from '../birth-record';

const record = {
  day: '2026-11-01',
  time: '01:30',
  timeZone: 'America/New_York',
  coords: { lat: 40.7, lon: -74 },
  fold: 'later',
} as const;
const id = '125af106-a2d8-4903-bdaa-7d6260f9cac9';

it('keeps fold selection and rejects a gap, invalid fields, missing fold or a personal key', async () => {
  const data = new Map<string, string>();
  const adapter: PrivateRecordStorage = {
    async read(key) {
      return data.get(key) ?? null;
    },
    async write(key, value) {
      data.set(key, value);
    },
    async remove(key) {
      data.delete(key);
    },
  };
  const store = birthRecordStore(adapter);
  await store.save(id, { ...record, extra: 'unwanted' } as typeof record);
  expect(await store.load(id)).toEqual(record);
  await expect(store.save('name', record)).rejects.toThrow();
  await expect(store.save(id, { ...record, fold: undefined })).rejects.toThrow();
  await expect(store.save(id, { ...record, day: '2026-03-08', time: '02:30' })).rejects.toThrow();
  await expect(store.save(id, { ...record, coords: { lat: 100, lon: 0 } })).rejects.toThrow();
  expect(await store.load(id)).toEqual(record);
  data.set(id, JSON.stringify({ version: 2, birth: record }));
  await expect(store.load(id)).rejects.toThrow('Unreadable birth record');
  data.set(id, 'private malformed detail');
  await expect(store.load(id)).rejects.toThrow(/^Unreadable birth record$/);
  await store.remove(id);
  expect(await store.load(id)).toBeNull();
});
