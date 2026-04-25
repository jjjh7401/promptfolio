// Raycast argument 토큰 치환 — 순수 함수, DOM/async 의존성 없음
// AC-EDITOR-05: 빈 값이면 원본 토큰 유지
// @MX:ANCHOR: [AUTO] 최종 프롬프트 생성 진입점 — CopyButton과 PromptPreview가 모두 사용
// @MX:REASON: fan_in >= 3 (DetailView, CopyButton, PromptPreview 파생)

import { parseRaycast } from './parse-raycast';

/**
 * content의 {argument ...} 토큰을 args 맵의 값으로 치환한다.
 *
 * 규칙 (AC-EDITOR-05):
 * - args[name]이 비어있지 않은 문자열 → 해당 값으로 토큰 전체 교체
 * - args[name]이 '' 또는 undefined → 원본 토큰 그대로 유지 (빈 치환 금지)
 * - args에 없는 변수 → 원본 토큰 그대로 유지
 */
export function substitute(content: string, args: Record<string, string>): string {
  if (!content) return '';

  const parsed = parseRaycast(content);
  if (parsed.length === 0) return content;

  // 모든 토큰 위치를 하나의 배열로 수집, 뒤에서 앞으로 교체해 인덱스 변화 방지
  type Replacement = { start: number; end: number; value: string; original: string };
  const replacements: Replacement[] = [];

  for (const arg of parsed) {
    const value = args[arg.name];
    // 값이 존재하고 비어있지 않을 때만 치환
    if (value !== undefined && value !== '') {
      for (const { start, end } of arg.occurrences) {
        replacements.push({ start, end, value, original: content.slice(start, end) });
      }
    }
  }

  if (replacements.length === 0) return content;

  // 위치 기준 내림차순 정렬 → 뒤에서 교체하면 앞 인덱스에 영향 없음
  replacements.sort((a, b) => b.start - a.start);

  let result = content;
  for (const { start, end, value } of replacements) {
    // String.replace의 특수 패턴($&, $1 등) 문제를 회피하기 위해 함수형 교체 사용
    result = result.slice(0, start) + value + result.slice(end);
  }

  return result;
}
