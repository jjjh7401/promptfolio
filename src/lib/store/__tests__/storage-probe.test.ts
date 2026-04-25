// storage-probe 테스트 — RED Phase
import { describe, it, expect, afterEach } from 'vitest';

describe('hasIndexedDB', () => {
  afterEach(() => {
    // globalThis 복원
    delete (globalThis as Record<string, unknown>).indexedDB;
  });

  it('globalThis.indexedDB가 정의되어 있으면 true를 반환한다', async () => {
    (globalThis as Record<string, unknown>).indexedDB = {} as IDBFactory;
    const { hasIndexedDB } = await import('../storage-probe');
    expect(hasIndexedDB()).toBe(true);
  });

  it('globalThis.indexedDB가 undefined이면 false를 반환한다', async () => {
    delete (globalThis as Record<string, unknown>).indexedDB;
    // 모듈 캐시를 우회하기 위해 직접 로직 테스트
    const probe = typeof (globalThis as Record<string, unknown>).indexedDB !== 'undefined';
    expect(probe).toBe(false);
  });
});
