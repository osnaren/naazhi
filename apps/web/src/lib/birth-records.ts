import { birthRecordStore, type PrivateRecordStorage } from '@naazhi/core';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

interface Records extends DBSchema {
  birth: {
    key: string;
    value: { key: CryptoKey; iv: Uint8Array<ArrayBuffer>; ciphertext: ArrayBuffer };
  };
}

async function usingRecords<T>(operation: (db: IDBPDatabase<Records>) => Promise<T>) {
  const db = await openDB<Records>('naazhi-private', 1, {
    upgrade(db) {
      db.createObjectStore('birth');
    },
  });
  try {
    return await operation(db);
  } finally {
    db.close();
  }
}

function parameters(id: string, iv: Uint8Array<ArrayBuffer>) {
  return { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode('naazhi.birth.v1.' + id) };
}

const storage: PrivateRecordStorage = {
  async write(id, value) {
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
      'encrypt',
      'decrypt',
    ]);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await crypto.subtle.encrypt(
      parameters(id, iv),
      key,
      new TextEncoder().encode(value),
    );
    await usingRecords((db) => db.put('birth', { key, iv, ciphertext }, id));
  },
  async read(id) {
    const row = await usingRecords((db) => db.get('birth', id));
    if (row === undefined) return null;
    const plaintext = await crypto.subtle.decrypt(parameters(id, row.iv), row.key, row.ciphertext);
    return new TextDecoder('utf-8', { fatal: true }).decode(plaintext);
  },
  async remove(id) {
    await usingRecords((db) => db.delete('birth', id));
  },
};

/** Births, encrypted in this browser. Each has its own key, which the browser won't give out. */
export const birthRecords = birthRecordStore(storage);

const coverKey = (id: string) => `${id}.cover`;
/** What is written on the outside of a kept leaf, locked the same way: a name is private too. */
export const birthCovers = {
  save: (id: string, cover: object) => storage.write(coverKey(id), JSON.stringify(cover)),
  load: async (id: string): Promise<unknown> =>
    JSON.parse((await storage.read(coverKey(id))) ?? 'null'),
  remove: (id: string) => storage.remove(coverKey(id)),
};
