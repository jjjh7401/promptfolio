// Raycast argument 토큰 파서 — 순수 함수, DOM/async 의존성 없음
// AC-EDITOR-01: {argument name="X" default="Y"} 토큰 파싱
// @MX:ANCHOR: [AUTO] 변수 편집기 진입점 — VariableForm, substitute, buildPreviewSpans 모두 이 결과 사용
// @MX:REASON: fan_in >= 3 (VariableForm, substitute, DetailView)

/** 파싱된 Raycast argument 정보 */
export interface RaycastArg {
  /** 변수명 */
  name: string;
  /** default 속성 값; 속성 자체가 없으면 undefined, default=""이면 '' */
  default: string | undefined;
  /** 원본 문자열에서 각 토큰의 위치 (start: inclusive, end: exclusive) */
  occurrences: Array<{ start: number; end: number }>;
}

/**
 * 콘텐츠에서 모든 {argument name="X" default="Y"} 토큰을 파싱한다.
 * - 같은 변수명이 여러 번 등장하면 항목 하나에 occurrences를 모두 기록
 * - 삽입 순서 = 최초 등장 순서
 * - 같은 이름에 서로 다른 default가 있을 때는 최초 등장의 default를 사용
 *   (이후 등장의 default는 무시: 사용자에게 단일 입력만 제공하기 위함)
 */
export function parseRaycast(content: string): RaycastArg[] {
  // SPEC 문서에 명시된 정확한 정규식 사용
  // g 플래그: 전역 검색
  // 메모: s(dotAll) 플래그 없음 — 개행이 포함된 default는 매칭되지 않음 (문서화된 제한)
  const TOKEN_RE = /\{argument\s+name="([^"]+)"(?:\s+default="([^"]*)")?\s*\}/g;

  // name → 인덱스 맵 (삽입 순서 관리)
  const nameToIndex = new Map<string, number>();
  const result: RaycastArg[] = [];

  let match: RegExpExecArray | null;

  while ((match = TOKEN_RE.exec(content)) !== null) {
    const fullMatch = match[0];
    const name = match[1] as string;
    // match[2]가 undefined면 default 속성 자체가 없는 것
    // match[2]가 ''이면 default=""인 것
    const rawDefault: string | undefined = match[2];
    const start = match.index;
    const end = start + fullMatch.length;

    if (!nameToIndex.has(name)) {
      // 최초 등장 — 새 항목 추가
      nameToIndex.set(name, result.length);
      result.push({
        name,
        // default 속성이 없으면 rawDefault === undefined → default: undefined
        // default=""이면 rawDefault === '' → default: ''
        default: rawDefault,
        occurrences: [{ start, end }],
      });
    } else {
      // 재등장 — occurrences만 추가 (default는 최초 등장 값 유지)
      const idx = nameToIndex.get(name);
      if (idx !== undefined) {
        result[idx]!.occurrences.push({ start, end });
      }
    }
  }

  return result;
}
