// filter.ts 유닛 테스트 — AC-SEARCH-03 커버리지
import { describe, it, expect } from 'vitest';
import {
  filterPrompts,
  parseFilterFromSearchParams,
  serializeFilterToSearchParams,
} from '../filter';
import type { Prompt } from '@/types/prompt';

// 테스트용 픽스처
const makePrompt = (overrides: Partial<Prompt> = {}): Prompt => ({
  id: 'test-prompt',
  title: 'Test Prompt',
  description: 'A test prompt description',
  content: 'Some content here',
  language: 'en',
  featured: false,
  sourceMedia: ['/images/test.png'],
  categories: {
    useCases: ['profile-avatar'],
    styles: ['watercolor'],
    subjects: ['portrait-selfie'],
  },
  createdAt: '2026-01-01T00:00:00Z',
  ...overrides,
});

const prompts: Prompt[] = [
  makePrompt({ id: 'p1', title: 'Watercolor Portrait', language: 'en', categories: { useCases: ['profile-avatar'], styles: ['watercolor'], subjects: ['portrait-selfie'] } }),
  makePrompt({ id: 'p2', title: '소셜 인플루언서', language: 'ko', categories: { useCases: ['social-media-post'], styles: ['photography'], subjects: ['portrait-selfie'] } }),
  makePrompt({ id: 'p3', title: 'Fantasy Dragon', language: 'en', categories: { useCases: ['wallpaper'], styles: ['illustration'], subjects: ['fantasy-creature'] } }),
];

describe('filterPrompts', () => {
  it('필터가 없으면 전체 프롬프트를 반환한다', () => {
    expect(filterPrompts(prompts, {})).toHaveLength(3);
  });

  it('q 검색은 title 에 대한 부분 일치를 수행한다', () => {
    const result = filterPrompts(prompts, { q: 'watercolor' });
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('p1');
  });

  it('언어 필터는 OR 로 동작한다', () => {
    const result = filterPrompts(prompts, { languages: ['ko'] });
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('p2');
  });

  it('useCase 필터: 선택된 항목 중 하나라도 일치하면 통과 (OR)', () => {
    const result = filterPrompts(prompts, { useCases: ['profile-avatar', 'wallpaper'] });
    expect(result.map((p) => p.id)).toEqual(expect.arrayContaining(['p1', 'p3']));
    expect(result).toHaveLength(2);
  });

  it('축 간 필터는 AND 로 동작한다 — useCase=profile-avatar AND style=watercolor', () => {
    const result = filterPrompts(prompts, {
      useCases: ['profile-avatar'],
      styles: ['watercolor'],
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe('p1');
  });

  it('축 간 AND — 한 축에서 탈락하면 결과에서 제외', () => {
    // p1은 watercolor 이지만 useCase=social-media-post 아님
    const result = filterPrompts(prompts, {
      useCases: ['social-media-post'],
      styles: ['watercolor'],
    });
    expect(result).toHaveLength(0);
  });

  it('빈 배열 입력 시 빈 배열 반환', () => {
    expect(filterPrompts([], { q: 'test' })).toHaveLength(0);
  });
});

describe('parseFilterFromSearchParams', () => {
  it('URLSearchParams 에서 필터를 파싱한다', () => {
    const params = new URLSearchParams('q=portrait&use_cases=profile-avatar&languages=en');
    const filter = parseFilterFromSearchParams(params);
    expect(filter.q).toBe('portrait');
    expect(filter.useCases).toEqual(['profile-avatar']);
    expect(filter.languages).toEqual(['en']);
  });

  it('빈 params 는 빈 필터를 반환한다', () => {
    const filter = parseFilterFromSearchParams(new URLSearchParams());
    expect(filter.q).toBeUndefined();
    expect(filter.useCases).toEqual([]);
  });
});

describe('serializeFilterToSearchParams', () => {
  it('필터를 URL 쿼리 문자열로 직렬화한다', () => {
    const qs = serializeFilterToSearchParams({ useCases: ['profile-avatar', 'wallpaper'], languages: ['ko'] });
    expect(qs).toContain('use_cases=profile-avatar%2Cwallpaper');
    expect(qs).toContain('languages=ko');
  });

  it('빈 필터는 빈 문자열을 반환한다', () => {
    expect(serializeFilterToSearchParams({})).toBe('');
  });
});
