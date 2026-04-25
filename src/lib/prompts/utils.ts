// 프롬프트 유틸리티 함수 — 클라이언트/서버 모두에서 사용 가능
// server-only 의존성 없음

/**
 * 프롬프트 본문에 Raycast 인수 문법 ({argument) 이 포함되어 있는지 확인한다.
 * Raycast Friendly 배지 자동 적용에 사용된다.
 */
export function hasRaycastArgs(content: string): boolean {
  return /\{argument\b/.test(content);
}
