// Saved sermons, kept only on this phone in IndexedDB, the browser's built-in database
// (https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API). Text only, never audio.
import type { Subtitle } from '../pipeline/queue';

export interface Sermon {
  /** Start time in milliseconds; also the key. */
  id: number;
  lines: Subtitle[];
}

const DB = 'sermons';
const STORE = 'sermons';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Ids of sermons older than the chosen number of weeks. 0 means never delete. */
export function expired(sermons: readonly Sermon[], weeks: number, now: number): number[] {
  if (!(weeks > 0)) return [];
  return sermons.filter((s) => now - s.id > weeks * WEEK_MS).map((s) => s.id);
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));
      // Wait for the whole transaction, so a write is really on disk.
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export const saveSermon = (sermon: Sermon) => run('readwrite', (s) => s.put(sermon));
export const getSermon = (id: number) =>
  run<Sermon | undefined>('readonly', (s) => s.get(id) as IDBRequest<Sermon | undefined>);
export const deleteSermon = (id: number) => run('readwrite', (s) => s.delete(id));
export const deleteAllSermons = () => run('readwrite', (s) => s.clear());

/** Newest first, after removing the ones that are too old. */
export async function listSermons(weeks: number, now = Date.now()): Promise<Sermon[]> {
  const all = await run<Sermon[]>('readonly', (s) => s.getAll() as IDBRequest<Sermon[]>);
  const old = expired(all, weeks, now);
  for (const id of old) await deleteSermon(id);
  return all.filter((s) => !old.includes(s.id)).sort((a, b) => b.id - a.id);
}
