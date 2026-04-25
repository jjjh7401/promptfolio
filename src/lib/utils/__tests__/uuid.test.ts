// uuid 유틸 테스트 — RED Phase
import { describe, it, expect } from 'vitest';
import { newId } from '../uuid';

describe('newId', () => {
  it('비어 있지 않은 문자열을 반환한다', () => {
    const id = newId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('두 번 호출하면 서로 다른 값을 반환한다', () => {
    const a = newId();
    const b = newId();
    expect(a).not.toBe(b);
  });

  it('UUID 형식(하이픈 포함 36자)을 따른다', () => {
    const id = newId();
    // xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('10회 반복 호출 시 모두 다른 값을 반환한다', () => {
    const ids = new Set(Array.from({ length: 10 }, () => newId()));
    expect(ids.size).toBe(10);
  });
});
