// 프롬프트 필터 유틸리티 — AC-SEARCH-03 구현
// 동일 축 내부: OR / 축 간: AND
import type { Prompt } from '@/types/prompt';

export interface PromptFilter {
  q?: string;
  useCases?: string[];
  styles?: string[];
  subjects?: string[];
  languages?: string[];
}

/**
 * 프롬프트 배열을 필터링한다.
 *
 * 규칙:
 * - 동일 축(useCases, styles, subjects) 내부: 선택된 항목 중 하나라도 일치하면 통과 (OR)
 * - 축 간: 비어있지 않은 모든 축을 모두 통과해야 함 (AND)
 * - q: title / description / content 에 대소문자 무관 부분 일치
 * - languages: OR (비어 있으면 언어 필터 없음)
 */
export function filterPrompts(
  prompts: Prompt[],
  filter: PromptFilter,
): Prompt[] {
  const { q, useCases, styles, subjects, languages } = filter;

  return prompts.filter((prompt) => {
    // 텍스트 검색
    if (q && q.trim() !== '') {
      const keyword = q.toLowerCase();
      const match =
        prompt.title.toLowerCase().includes(keyword) ||
        prompt.description.toLowerCase().includes(keyword) ||
        prompt.content.toLowerCase().includes(keyword);
      if (!match) return false;
    }

    // 언어 필터 (OR)
    if (languages && languages.length > 0) {
      if (!languages.includes(prompt.language)) return false;
    }

    // useCase 축 필터 (OR)
    if (useCases && useCases.length > 0) {
      const hasMatch = useCases.some((id) =>
        prompt.categories.useCases.includes(id),
      );
      if (!hasMatch) return false;
    }

    // style 축 필터 (OR)
    if (styles && styles.length > 0) {
      const hasMatch = styles.some((id) =>
        prompt.categories.styles.includes(id),
      );
      if (!hasMatch) return false;
    }

    // subject 축 필터 (OR)
    if (subjects && subjects.length > 0) {
      const hasMatch = subjects.some((id) =>
        prompt.categories.subjects.includes(id),
      );
      if (!hasMatch) return false;
    }

    return true;
  });
}

/**
 * URLSearchParams에서 PromptFilter 객체로 변환한다.
 * URL이 필터 상태의 단일 소스 (AC-SEARCH-04)
 */
export function parseFilterFromSearchParams(
  params: URLSearchParams | Record<string, string | string[]>,
): PromptFilter {
  const get = (key: string): string | null => {
    if (params instanceof URLSearchParams) return params.get(key);
    const val = params[key];
    if (!val) return null;
    return Array.isArray(val) ? val[0] ?? null : val;
  };

  const parseCSV = (key: string): string[] => {
    const val = get(key);
    if (!val) return [];
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  };

  return {
    q: get('q') ?? undefined,
    useCases: parseCSV('use_cases'),
    styles: parseCSV('styles'),
    subjects: parseCSV('subjects'),
    languages: parseCSV('languages'),
  };
}

/**
 * PromptFilter를 URLSearchParams 문자열로 직렬화한다.
 */
export function serializeFilterToSearchParams(filter: PromptFilter): string {
  const params = new URLSearchParams();

  if (filter.q) params.set('q', filter.q);
  if (filter.useCases?.length) params.set('use_cases', filter.useCases.join(','));
  if (filter.styles?.length) params.set('styles', filter.styles.join(','));
  if (filter.subjects?.length) params.set('subjects', filter.subjects.join(','));
  if (filter.languages?.length) params.set('languages', filter.languages.join(','));

  return params.toString();
}
