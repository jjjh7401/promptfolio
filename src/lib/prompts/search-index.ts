// FlexSearch 기반 전문 검색 인덱스 — M3 CommandPalette에서 사용
// CJK(한국어) 지원을 위해 tokenize: 'forward' 사용
// 클라이언트 컴포넌트에서 동적 import로 로드 (SSR 번들 제외)
import type { Prompt } from '@/types/prompt';

// @MX:NOTE: [AUTO] FlexSearch Document 타입은 @types/flexsearch 미존재 → 로컬 타입 선언
// flexsearch v0.8.x API: Document는 multi-field 인덱스, search()는 field별 결과 배열 반환

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type FlexSearchDoc = any;

/**
 * Prompt 배열로 FlexSearch Document 인덱스를 비동기로 생성한다.
 * dynamic import를 통해 SSR 번들에서 flexsearch를 제외한다.
 * tokenize: 'forward'는 한국어 부분 일치 검색에 필요하다.
 */
export async function buildSearchIndex(prompts: Prompt[]): Promise<FlexSearchDoc> {
  const flexsearch = await import('flexsearch');
  const Document = flexsearch.Document;

  const index = new Document({
    tokenize: 'forward',
    document: {
      id: 'id',
      index: ['title', 'description', 'content'],
    },
  });

  for (const prompt of prompts) {
    index.add({
      id: prompt.id,
      title: prompt.title,
      description: prompt.description,
      content: prompt.content,
    });
  }

  return index;
}

/**
 * FlexSearch Document 인덱스로 검색해 매칭 prompt ID 배열을 반환한다.
 * 빈 쿼리는 빈 배열을 반환한다.
 */
export function searchPrompts(
  index: FlexSearchDoc,
  query: string,
  limit = 8,
): string[] {
  if (!query.trim()) return [];

  // search()는 필드별 결과 배열: [{ field: 'title', result: ['id1', ...] }, ...]
  const results = index.search(query, { limit }) as Array<{
    field: string;
    result: string[];
  }>;

  // 중복 제거하면서 순서 유지 (title 매치 우선)
  const seen = new Set<string>();
  const ids: string[] = [];

  for (const { result } of results) {
    for (const id of result) {
      if (!seen.has(id)) {
        seen.add(id);
        ids.push(id);
        if (ids.length >= limit) return ids;
      }
    }
  }

  return ids;
}
