// search-index.ts 유닛 테스트 — FlexSearch Document 통합
import { describe, it, expect } from 'vitest';
import { buildSearchIndex, searchPrompts } from '../search-index';
import type { Prompt } from '@/types/prompt';

const makePrompt = (overrides: Partial<Prompt> = {}): Prompt => ({
  id: 'p1',
  title: 'Soft Watercolor Portrait',
  description: 'Dreamy watercolor portrait',
  content: 'Watercolor portrait of {argument name="subject"}',
  language: 'en',
  featured: false,
  sourceMedia: ['/images/test.png'],
  categories: { useCases: ['profile-avatar'], styles: ['watercolor'], subjects: ['portrait-selfie'] },
  createdAt: '2026-01-01T00:00:00Z',
  ...overrides,
});

const samplePrompts: Prompt[] = [
  makePrompt({ id: 'p1', title: 'Soft Watercolor Portrait', description: 'Dreamy watercolor portrait' }),
  makePrompt({ id: 'p2', title: '소셜 인플루언서 샷', description: '인스타그램용 라이프스타일 사진', content: '한국어 내용 테스트' }),
  makePrompt({ id: 'p3', title: 'Fantasy Dragon Illustration', description: 'Epic dragon scene' }),
];

describe('buildSearchIndex', () => {
  it('인덱스 객체를 생성한다', async () => {
    const index = await buildSearchIndex(samplePrompts);
    expect(index).toBeDefined();
    expect(typeof index.search).toBe('function');
  });
});

describe('searchPrompts', () => {
  it('영어 제목 정확 검색이 동작한다', async () => {
    const index = await buildSearchIndex(samplePrompts);
    const ids = searchPrompts(index, 'watercolor');
    expect(ids).toContain('p1');
  });

  it('부분 일치 검색이 동작한다', async () => {
    const index = await buildSearchIndex(samplePrompts);
    const ids = searchPrompts(index, 'dragon');
    expect(ids).toContain('p3');
  });

  it('한국어 텍스트 검색이 동작한다', async () => {
    const index = await buildSearchIndex(samplePrompts);
    const ids = searchPrompts(index, '인스타그램');
    expect(ids).toContain('p2');
  });

  it('빈 쿼리는 빈 배열을 반환한다', async () => {
    const index = await buildSearchIndex(samplePrompts);
    expect(searchPrompts(index, '')).toEqual([]);
    expect(searchPrompts(index, '   ')).toEqual([]);
  });
});
