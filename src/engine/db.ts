import type { LevelDefinition } from '../types/level.schema';

/** A room kept in this browser. Its uploaded files live in a second store, keyed by [room id, path]. */
export interface SavedRoom { id: string; level: LevelDefinition; base: string; cover: Blob | string; updatedAt: number }

let opening: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  return (opening ??= new Promise<IDBDatabase>((ok, no) => {
    const r = indexedDB.open('quoppa-escape-studio', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('rooms', { keyPath: 'id' }); r.result.createObjectStore('files'); };
    r.onsuccess = () => { r.result.onclose = () => { opening = null; }; ok(r.result); };
    r.onerror = () => no(r.error);
  }).catch((e) => { opening = null; throw e; }));
}
async function run<T>(mode: IDBTransactionMode, work: (rooms: IDBObjectStore, files: IDBObjectStore) => () => T): Promise<T> {
  const tx = (await open()).transaction(['rooms', 'files'], mode);
  return new Promise<T>((ok, no) => {
    const result = work(tx.objectStore('rooms'), tx.objectStore('files'));
    tx.oncomplete = () => ok(result());
    tx.onabort = tx.onerror = () => no(tx.error ?? new Error('Storage failed'));
  });
}
const filesOf = (id: string) => IDBKeyRange.bound([id], [id, []]);

export const listRooms = () => run('readonly', (rooms) => { const r = rooms.getAll() as IDBRequest<SavedRoom[]>; return () => r.result.sort((a, b) => b.updatedAt - a.updatedAt); });

export const readFiles = (id: string) => run('readonly', (_, files) => {
  const k = files.getAllKeys(filesOf(id)), v = files.getAll(filesOf(id)) as IDBRequest<Blob[]>;
  return () => new Map(k.result.map((key, i) => [(key as [string, string])[1], v.result[i]]));
});

/** Saves the room and exactly the files it uses, all or nothing. */
export const writeRoom = (room: SavedRoom, used: Map<string, Blob>) => run<void>('readwrite', (rooms, files) => {
  rooms.put(room);
  const k = files.getAllKeys(filesOf(room.id));
  k.onsuccess = () => {
    const stored = new Set(k.result.map((key) => (key as [string, string])[1]));
    stored.forEach((p) => { if (!used.has(p)) files.delete([room.id, p]); });
    used.forEach((blob, p) => { if (!stored.has(p)) files.put(blob, [room.id, p]); });
  };
  return () => undefined;
});

export const removeRoom = (id: string) => run<void>('readwrite', (rooms, files) => { rooms.delete(id); files.delete(filesOf(id)); return () => undefined; });
