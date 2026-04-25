// findCreationById 헬퍼 유닛 테스트 — 3 케이스
// 순수 함수 테스트: items 파라미터를 직접 전달
import { describe, expect, it } from 'vitest';
import { findCreationById } from '../creations';
import type { MockCreation } from '../creations';

// 테스트 픽스처 (인라인)
const FIXTURES: MockCreation[] = [
  {
    id: 'creation-001',
    title: '비 오는 날의 서울 골목',
    authorHandle: '@jimin',
    authorColor: '#7C3AED',
    likes: 142,
    prompt: 'cinematic rainy night, seoul alley',
    tags: ['시네마틱', '도시풍경'],
  },
  {
    id: 'creation-002',
    title: '수채화 카페 메뉴판',
    authorHandle: '@sora_k',
    authorColor: '#F59E0B',
    likes: 87,
    prompt: 'hand-drawn watercolor cafe menu',
    tags: ['수채화', '메뉴'],
  },
];

describe('findCreationById', () => {
  it('존재하는 id를 전달하면 해당 크리에이션을 반환한다', () => {
    const result = findCreationById(FIXTURES, 'creation-001');
    expect(result).not.toBeNull();
    expect(result?.id).toBe('creation-001');
    expect(result?.title).toBe('비 오는 날의 서울 골목');
  });

  it('존재하지 않는 id를 전달하면 null을 반환한다', () => {
    const result = findCreationById(FIXTURES, 'does-not-exist');
    expect(result).toBeNull();
  });

  it('빈 문자열을 전달하면 null을 반환한다', () => {
    const result = findCreationById(FIXTURES, '');
    expect(result).toBeNull();
  });
});
