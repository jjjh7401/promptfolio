// IndexedDB 어댑터 — 바닐라 IDB API 사용 (라이브러리 의존성 없음)
import type { UserCollection } from '@/types/prompt';
import type { CollectionStore, UpsertInput } from './collection';
import { collectionBus } from './collection';
import { newId } from '@/lib/utils/uuid';

const DB_VERSION = 1;
const STORE_NAME = 'collection';

// IDBDatabase Promise를 열 때 한 번만 열고 캐싱
function openDB(dbName: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        // promptId 조회용 인덱스 (코드에서 고유성 보장)
        objectStore.createIndex('promptId_idx', 'promptId', { unique: false });
      }
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onerror = (event) => {
      reject((event.target as IDBOpenDBRequest).error);
    };
  });
}

function idbRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function createIndexedDBAdapter(dbName = 'promptfolio_db'): CollectionStore {
  // 모듈 스코프에서 DB 연결을 캐시
  let dbPromise: Promise<IDBDatabase> | null = null;
  // 동시 upsert 경쟁 조건 방지용 직렬화 큐
  let upsertQueue: Promise<UserCollection> = Promise.resolve(null as unknown as UserCollection);

  function getDB(): Promise<IDBDatabase> {
    if (!dbPromise) {
      dbPromise = openDB(dbName);
    }
    return dbPromise;
  }

  async function getAll(): Promise<UserCollection[]> {
    const db = await getDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const all = await idbRequest<UserCollection[]>(store.getAll());
    // lastEditedAt 내림차순 정렬
    return all.sort(
      (a, b) => new Date(b.lastEditedAt).getTime() - new Date(a.lastEditedAt).getTime(),
    );
  }

  async function getByPromptId(promptId: string): Promise<UserCollection | null> {
    const db = await getDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('promptId_idx');
    const result = await idbRequest<UserCollection | undefined>(index.get(promptId));
    return result ?? null;
  }

  async function upsertInner(entry: UpsertInput): Promise<UserCollection> {
    const now = new Date().toISOString();
    const existing = await getByPromptId(entry.promptId);

    const record: UserCollection = existing
      ? {
          ...existing,
          variableSnapshot: entry.variableSnapshot,
          lastEditedAt: now,
        }
      : {
          id: newId(),
          promptId: entry.promptId,
          folder: entry.folder ?? 'default',
          variableSnapshot: entry.variableSnapshot,
          starredAt: entry.starredAt ?? now,
          lastEditedAt: now,
        };

    const db = await getDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    await idbRequest(store.put(record));

    // 변경 이벤트 발행
    collectionBus.dispatchEvent(new Event('change'));
    return record;
  }

  async function upsert(entry: UpsertInput): Promise<UserCollection> {
    // 동시 upsert를 직렬화하여 경쟁 조건 방지
    upsertQueue = upsertQueue.then(() => upsertInner(entry), () => upsertInner(entry));
    return upsertQueue;
  }

  async function remove(promptId: string): Promise<void> {
    const existing = await getByPromptId(promptId);
    if (!existing) return; // 멱등성 보장

    const db = await getDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    await idbRequest(store.delete(existing.id));

    collectionBus.dispatchEvent(new Event('change'));
  }

  async function clear(): Promise<void> {
    const db = await getDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    await idbRequest(store.clear());
    collectionBus.dispatchEvent(new Event('change'));
  }

  return { getAll, getByPromptId, upsert, remove, clear };
}
