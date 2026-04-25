// 프리뷰 스팬 생성 — 치환 결과를 literal/variable/token 스팬으로 분리
// AC-EDITOR-02: 변경 영역 인디고 하이라이트를 위한 데이터 모델

import { parseRaycast } from './parse-raycast';

/** 프리뷰 스팬 타입 */
export interface PreviewSpan {
  /** 렌더링할 텍스트 */
  text: string;
  /** literal: 일반 텍스트 | variable: 치환된 변수 | token: 미치환 토큰 */
  kind: 'literal' | 'variable' | 'token';
  /** variable 또는 token일 때 변수명 */
  variableName?: string;
}

/**
 * content를 파싱해 PreviewSpan 배열로 분리한다.
 * - 치환된 변수 → variable 스팬 (인디고 하이라이트 대상)
 * - 미치환 토큰 (빈 값 or args에 없음) → token 스팬 (희미한 스타일)
 * - 그 외 텍스트 → literal 스팬
 * - 빈 text의 스팬은 포함하지 않음 (렌더링 효율)
 */
export function buildPreviewSpans(
  content: string,
  args: Record<string, string>,
): PreviewSpan[] {
  const parsed = parseRaycast(content);

  if (parsed.length === 0) {
    // 토큰 없음 → 전체를 단일 literal 스팬으로
    return content ? [{ text: content, kind: 'literal' }] : [];
  }

  // 모든 토큰 위치를 하나의 배열로 수집 + 메타 정보
  type TokenEntry = {
    start: number;
    end: number;
    name: string;
    originalToken: string;
    kind: 'variable' | 'token';
    replacedText: string;
  };

  const tokens: TokenEntry[] = [];

  for (const arg of parsed) {
    const value = args[arg.name];
    const isReplaced = value !== undefined && value !== '';
    for (const { start, end } of arg.occurrences) {
      tokens.push({
        start,
        end,
        name: arg.name,
        originalToken: content.slice(start, end),
        kind: isReplaced ? 'variable' : 'token',
        replacedText: isReplaced ? value : content.slice(start, end),
      });
    }
  }

  // 위치 기준 오름차순 정렬
  tokens.sort((a, b) => a.start - b.start);

  const spans: PreviewSpan[] = [];
  let cursor = 0;

  for (const token of tokens) {
    // 토큰 앞의 literal 텍스트
    if (token.start > cursor) {
      const literalText = content.slice(cursor, token.start);
      if (literalText) {
        spans.push({ text: literalText, kind: 'literal' });
      }
    }

    // 토큰 스팬 (variable 또는 token)
    spans.push({
      text: token.replacedText,
      kind: token.kind,
      variableName: token.name,
    });

    cursor = token.end;
  }

  // 마지막 토큰 이후 남은 literal 텍스트
  if (cursor < content.length) {
    const remainingText = content.slice(cursor);
    if (remainingText) {
      spans.push({ text: remainingText, kind: 'literal' });
    }
  }

  return spans;
}
