// localStorage 어댑터 테스트 — RED Phase
import { describe, it, expect, beforeEach } from 'vitest';

// localStorage 폴리필 (Node.js 환경)
const store = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    get length() { return store.size; },
    key: (i: number) => [...store.keys()][i] ?? null,
  } as Storage,
  writable: true,
  configurable: true,
});

// indexedDB를 없애서 localStorage 어댑터를 강제 사용하도록 함
Object.defineProperty(globalThis, 'indexedDB', {
  value: undefined,
  writable: true,
  configurable: true,
});

import { createLocalStorageAdapter, StorageQuotaError } from '../collection.localstorage';

describe('LocalStorage 컬렉션 어댑터', () => {
  let adapter: ReturnType<typeof createLocalStorageAdapter>;

  beforeEach(() => {
    store.clear();
    adapter = createLocalStorageAdapter();
  });

  it('빈 스토어에서 getAll은 빈 배열을 반환한다', async () => {
    const result = await adapter.getAll();
    expect(result).toEqual([]);
  });

  it('upsert는 새 항목을 생성하고 id, starredAt, lastEditedAt을 채운다', async () => {
    const entry = await adapter.upsert({
      promptId: 'prompt-1',
      folder: 'default',
      variableSnapshot: { name: 'test' },
    });
    expect(entry.id).toBeTruthy();
    expect(entry.promptId).toBe('prompt-1');
    expect(entry.folder).toBe('default');
    expect(entry.starredAt).toBeTruthy();
    expect(entry.lastEditedAt).toBeTruthy();
    expect(entry.variableSnapshot).toEqual({ name: 'test' });
  });

  it('folder가 없으면 default로 설정된다', async () => {
    const entry = await adapter.upsert({
      promptId: 'prompt-2',
      variableSnapshot: {},
    });
    expect(entry.folder).toBe('default');
  });

  it('동일 promptId 재저장 시 variableSnapshot과 lastEditedAt이 갱신되고 starredAt과 id는 보존된다 (AC-COLLECT-03)', async () => {
    const first = await adapter.upsert({
      promptId: 'prompt-3',
      variableSnapshot: { a: 'old' },
    });

    // 시간이 달라지도록 잠시 대기
    await new Promise(r => setTimeout(r, 5));

    const second = await adapter.upsert({
      promptId: 'prompt-3',
      variableSnapshot: { a: 'new' },
    });

    expect(second.id).toBe(first.id);
    expect(second.starredAt).toBe(first.starredAt);
    expect(second.variableSnapshot).toEqual({ a: 'new' });
    expect(second.lastEditedAt).not.toBe(first.lastEditedAt);
  });

  it('getByPromptId는 저장된 항목을 반환한다', async () => {
    await adapter.upsert({ promptId: 'prompt-4', variableSnapshot: {} });
    const found = await adapter.getByPromptId('prompt-4');
    expect(found).not.toBeNull();
    expect(found?.promptId).toBe('prompt-4');
  });

  it('getByPromptId는 존재하지 않는 promptId에 null을 반환한다', async () => {
    const result = await adapter.getByPromptId('not-exist');
    expect(result).toBeNull();
  });

  it('remove는 항목을 삭제한다', async () => {
    await adapter.upsert({ promptId: 'prompt-5', variableSnapshot: {} });
    await adapter.remove('prompt-5');
    const found = await adapter.getByPromptId('prompt-5');
    expect(found).toBeNull();
  });

  it('remove는 존재하지 않는 promptId에 오류를 던지지 않는다', async () => {
    await expect(adapter.remove('not-exist')).resolves.toBeUndefined();
  });

  it('clear는 모든 항목을 삭제한다', async () => {
    await adapter.upsert({ promptId: 'p1', variableSnapshot: {} });
    await adapter.upsert({ promptId: 'p2', variableSnapshot: {} });
    await adapter.clear();
    const all = await adapter.getAll();
    expect(all).toHaveLength(0);
  });

  it('getAll은 lastEditedAt 내림차순으로 정렬한다', async () => {
    await adapter.upsert({ promptId: 'older', variableSnapshot: {} });
    await new Promise(r => setTimeout(r, 5));
    await adapter.upsert({ promptId: 'newer', variableSnapshot: {} });
    const all = await adapter.getAll();
    expect(all[0]!.promptId).toBe('newer');
    expect(all[1]!.promptId).toBe('older');
  });

  it('빈 variableSnapshot {}으로 upsert할 수 있다', async () => {
    const entry = await adapter.upsert({ promptId: 'p-empty', variableSnapshot: {} });
    expect(entry.variableSnapshot).toEqual({});
  });

  it('setItem이 QuotaExceededError를 던지면 StorageQuotaError가 발생한다', async () => {
    const originalSetItem = (globalThis.localStorage as Storage).setItem;
    (globalThis.localStorage as Storage).setItem = () => {
      const err = new DOMException('QuotaExceededError', 'QuotaExceededError');
      throw err;
    };

    await expect(
      adapter.upsert({ promptId: 'quota-test', variableSnapshot: {} })
    ).rejects.toThrow(StorageQuotaError);

    (globalThis.localStorage as Storage).setItem = originalSetItem;
  });
});
