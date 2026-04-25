// localStorage 어댑터 — IndexedDB 미지원 환경 폴백
import type { UserCollection } from '@/types/prompt';
import type { CollectionStore, UpsertInput } from './collection';
import { collectionBus } from './collection';
import { newId } from '@/lib/utils/uuid';

const LS_KEY = 'promptfolio_collection_v1';

// 스토리지 용량 초과 오류 타입
export class StorageQuotaError extends Error {
  constructor(public readonly storage: 'indexedDB' | 'localStorage') {
    super(`Storage quota exceeded: ${storage}`);
    this.name = 'StorageQuotaError';
  }
}

function readAll(): UserCollection[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as UserCollection[];
  } catch {
    return [];
  }
}

function writeAll(data: UserCollection[]): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(data));
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      throw new StorageQuotaError('localStorage');
    }
    throw e;
  }
}

export function createLocalStorageAdapter(): CollectionStore {
  async function getAll(): Promise<UserCollection[]> {
    const all = readAll();
    return all.sort(
      (a, b) => new Date(b.lastEditedAt).getTime() - new Date(a.lastEditedAt).getTime(),
    );
  }

  async function getByPromptId(promptId: string): Promise<UserCollection | null> {
    const all = readAll();
    return all.find((e) => e.promptId === promptId) ?? null;
  }

  async function upsert(entry: UpsertInput): Promise<UserCollection> {
    const now = new Date().toISOString();
    const all = readAll();
    const existingIdx = all.findIndex((e) => e.promptId === entry.promptId);

    let record: UserCollection;
    const existing = existingIdx >= 0 ? all[existingIdx] : undefined;
    if (existing) {
      record = {
        id: existing.id,
        promptId: existing.promptId,
        folder: existing.folder,
        note: existing.note,
        variableSnapshot: entry.variableSnapshot,
        starredAt: existing.starredAt,
        lastEditedAt: now,
      };
      all[existingIdx] = record;
    } else {
      record = {
        id: newId(),
        promptId: entry.promptId,
        folder: entry.folder ?? 'default',
        variableSnapshot: entry.variableSnapshot,
        starredAt: entry.starredAt ?? now,
        lastEditedAt: now,
      };
      all.push(record);
    }

    writeAll(all); // QuotaExceededError 발생 시 StorageQuotaError로 변환
    collectionBus.dispatchEvent(new Event('change'));
    return record;
  }

  async function remove(promptId: string): Promise<void> {
    const all = readAll();
    const filtered = all.filter((e) => e.promptId !== promptId);
    if (filtered.length !== all.length) {
      writeAll(filtered);
      collectionBus.dispatchEvent(new Event('change'));
    }
  }

  async function clear(): Promise<void> {
    writeAll([]);
    collectionBus.dispatchEvent(new Event('change'));
  }

  return { getAll, getByPromptId, upsert, remove, clear };
}
