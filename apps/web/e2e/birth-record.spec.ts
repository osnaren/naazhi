import { test, expect } from '@playwright/test';
import { build } from 'esbuild';

test('saved birth details survive restart encrypted and fail closed on tampering', async ({
  page,
  context,
}) => {
  const bundle = await build({
    entryPoints: ['src/lib/birth-records.ts'],
    bundle: true,
    write: false,
    globalName: 'birthModule',
    platform: 'browser',
    format: 'iife',
  });
  const script = bundle.outputFiles[0]!.text;
  await page.goto('/en/today');
  await page.addScriptTag({ content: script });
  const id = await page.evaluate(async () => {
    const key = crypto.randomUUID();
    const store = birthModule.birthRecords;
    await store.save(key, {
      day: '1995-03-11',
      time: '12:34',
      timeZone: 'Asia/Kolkata',
      coords: { lat: 13, lon: 80 },
    });
    return key;
  });
  await page.close();
  const fresh = await context.newPage();
  await fresh.goto('/ta/today');
  await fresh.addScriptTag({ content: script });
  const result = await fresh.evaluate(async (key) => {
    const store = birthModule.birthRecords;
    const saved = await store.load(key);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open('naazhi-private');
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const tx = db.transaction('birth', 'readwrite');
    const table = tx.objectStore('birth');
    const differentId = crypto.randomUUID();
    const request = table.get(key);
    const protection = await new Promise<boolean>((resolve, reject) => {
      request.onsuccess = () => {
        const row = request.result;
        const encrypted =
          row.key.extractable === false &&
          row.ciphertext instanceof ArrayBuffer &&
          !JSON.stringify(row).includes('1995-03-11');
        const bytes = new Uint8Array(row.ciphertext);
        table.put(row, differentId);
        bytes[0] = bytes[0]! ^ 1;
        table.put(row, key);
        resolve(encrypted);
      };
      request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
    db.close();
    await store.load(differentId).then(
      () => {
        throw new Error('Accepted record substitution');
      },
      () => undefined,
    );
    await store.remove(differentId);
    const rejected = await store.load(key).then(
      () => false,
      () => true,
    );
    await store.remove(key);
    return { day: saved?.day, protection, rejected, deleted: (await store.load(key)) === null };
  }, id);
  expect(result).toEqual({ day: '1995-03-11', protection: true, rejected: true, deleted: true });
});

declare const birthModule: typeof import('../src/lib/birth-records');
