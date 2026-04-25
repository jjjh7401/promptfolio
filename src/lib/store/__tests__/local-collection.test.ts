// LocalCollection 유닛 테스트 — 6 케이스
// Node.js 환경, localStorage 폴리필 사용

import { describe, it, expect, beforeEach } from 'vitest';

// localStorage 폴리필 (Node.js 환경)
const store = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
    get length() {
      return store.size;
    },
    key: (i: number) => [...store.keys()][i] ?? null,
  } as Storage,
  writable: true,
  configurable: true,
});

import { LocalCollection } from '../local-collection';

interface TestItem {
  id: string;
  value: string;
}

describe('LocalCollection', () => {
  let col: LocalCollection<TestItem>;

  beforeEach(() => {
    store.clear();
    col = new LocalCollection<TestItem>('test.v1');
  });

  it('빈 스토어에서 list()는 빈 배열을 반환한다', () => {
    expect(col.list()).toEqual([]);
  });

  it('add()는 항목을 추가하고 반환하며 최신 항목이 앞에 위치한다', () => {
    const a = col.add({ id: 'a', value: 'first' });
    const b = col.add({ id: 'b', value: 'second' });
    expect(a.id).toBe('a');
    expect(b.id).toBe('b');
    const all = col.list();
    expect(all[0]?.id).toBe('b'); // 최신순
    expect(all[1]?.id).toBe('a');
  });

  it('get()은 id로 항목을 반환하고 없으면 null을 반환한다', () => {
    col.add({ id: 'x', value: 'hello' });
    expect(col.get('x')?.value).toBe('hello');
    expect(col.get('not-exist')).toBeNull();
  });

  it('update()는 기존 항목을 부분 업데이트한다', () => {
    col.add({ id: 'u', value: 'old' });
    const updated = col.update('u', { value: 'new' });
    expect(updated?.value).toBe('new');
    expect(col.get('u')?.value).toBe('new');
  });

  it('update()는 존재하지 않는 id에 null을 반환한다', () => {
    const result = col.update('ghost', { value: 'x' });
    expect(result).toBeNull();
  });

  it('remove()는 항목을 삭제하고 clear()는 모든 항목을 삭제한다', () => {
    col.add({ id: 'r1', value: 'a' });
    col.add({ id: 'r2', value: 'b' });
    col.remove('r1');
    expect(col.get('r1')).toBeNull();
    expect(col.get('r2')).not.toBeNull();

    col.clear();
    expect(col.list()).toHaveLength(0);
  });

  it('subscribe()는 add/update/remove/clear 시 리스너를 호출한다', () => {
    let count = 0;
    const unsub = col.subscribe(() => count++);

    col.add({ id: 's1', value: 'v' });
    col.update('s1', { value: 'v2' });
    col.remove('s1');
    col.clear();

    expect(count).toBe(4);
    unsub();

    // 구독 해제 후에는 호출되지 않아야 함
    col.add({ id: 's2', value: 'after' });
    expect(count).toBe(4);
  });
});
