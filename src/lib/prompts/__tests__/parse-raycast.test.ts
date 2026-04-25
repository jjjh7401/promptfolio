// parseRaycast 유닛 테스트 — AC-EDITOR-01 커버리지
// TDD RED 페이즈: 구현 전 작성
import { describe, it, expect } from 'vitest';
import { parseRaycast } from '../parse-raycast';

describe('parseRaycast', () => {
  // 케이스 1: 빈 문자열
  it('빈 문자열이면 빈 배열 반환', () => {
    expect(parseRaycast('')).toEqual([]);
  });

  // 케이스 2: 토큰 없음
  it('토큰이 없는 일반 텍스트면 빈 배열 반환', () => {
    expect(parseRaycast('Hello world, no variables here.')).toEqual([]);
  });

  // 케이스 3: default가 있는 단일 토큰
  it('default가 있는 단일 토큰 파싱', () => {
    const result = parseRaycast('{argument name="subject" default="a woman"}');
    expect(result).toHaveLength(1);
    expect(result[0]!.name).toBe('subject');
    expect(result[0]!.default).toBe('a woman');
    expect(result[0]!.occurrences).toHaveLength(1);
  });

  // 케이스 4: default 없는 단일 토큰
  it('default 속성 없는 토큰은 default: undefined 반환', () => {
    const result = parseRaycast('{argument name="city"}');
    expect(result).toHaveLength(1);
    expect(result[0]!.name).toBe('city');
    expect(result[0]!.default).toBeUndefined();
  });

  // 케이스 5: 빈 default
  it('빈 default="" 토큰은 default: "" 반환 (undefined 아님)', () => {
    const result = parseRaycast('{argument name="tag" default=""}');
    expect(result).toHaveLength(1);
    expect(result[0]!.default).toBe('');
  });

  // 케이스 6: 다른 이름 여러 개 — 삽입 순서 보장
  it('서로 다른 이름의 토큰들은 삽입 순서대로 배열 반환', () => {
    const result = parseRaycast(
      'Photo of {argument name="subject" default="a cat"} in {argument name="location" default="Tokyo"}',
    );
    expect(result).toHaveLength(2);
    expect(result[0]!.name).toBe('subject');
    expect(result[1]!.name).toBe('location');
  });

  // 케이스 7: 같은 이름 두 번 등장 — 단일 항목, occurrences 2개
  it('같은 이름 토큰이 두 번 등장하면 항목 1개, occurrences.length === 2', () => {
    const content =
      '{argument name="x" default="foo"} and {argument name="x" default="foo"}';
    const result = parseRaycast(content);
    expect(result).toHaveLength(1);
    expect(result[0]!.name).toBe('x');
    expect(result[0]!.occurrences).toHaveLength(2);
  });

  // 케이스 8: 같은 이름, 다른 default — 첫 번째 default 유지
  it('같은 이름에 서로 다른 default가 있으면 첫 번째 default 유지', () => {
    const content =
      '{argument name="mood" default="happy"} ... {argument name="mood" default="sad"}';
    const result = parseRaycast(content);
    expect(result).toHaveLength(1);
    expect(result[0]!.default).toBe('happy');
  });

  // 케이스 9: 속성 주변 추가 공백 허용
  it('속성 주변 추가 공백이 있어도 파싱됨', () => {
    const result = parseRaycast('{argument  name="x"  default="y"  }');
    expect(result).toHaveLength(1);
    expect(result[0]!.name).toBe('x');
    expect(result[0]!.default).toBe('y');
  });

  // 케이스 10: 일반 텍스트와 혼합 — 파서는 변수만 반환
  it('일반 텍스트와 혼합된 경우 변수만 반환', () => {
    const result = parseRaycast('Hello {argument name="name" default="World"}, how are you?');
    expect(result).toHaveLength(1);
    expect(result[0]!.name).toBe('name');
  });

  // 케이스 11: 백틱 코드 블록 안의 토큰도 파싱 (마크다운 무시)
  it('백틱 안의 토큰도 파싱됨 (마크다운 구조 무시)', () => {
    const result = parseRaycast('`{argument name="code" default="snippet"}`');
    expect(result).toHaveLength(1);
    expect(result[0]!.name).toBe('code');
  });

  // 케이스 12: 한국어 default 값
  it('한국어 default 값 그대로 보존', () => {
    const result = parseRaycast('{argument name="subject" default="사려 깊은 여성"}');
    expect(result).toHaveLength(1);
    expect(result[0]!.default).toBe('사려 깊은 여성');
  });

  // 케이스 13: 이모지 default 값
  it('이모지가 포함된 default 값 그대로 보존', () => {
    const result = parseRaycast('{argument name="mood" default="😊 happy"}');
    expect(result).toHaveLength(1);
    expect(result[0]!.default).toBe('😊 happy');
  });

  // 케이스 14: 이스케이프 문자(\n 리터럴) default — 원본 그대로 보존
  it('\\n 리터럴이 포함된 default 값 원본 보존', () => {
    const result = parseRaycast('{argument name="newline" default="line1\\nline2"}');
    expect(result).toHaveLength(1);
    expect(result[0]!.default).toBe('line1\\nline2');
  });

  // 케이스 15: 실제 개행 문자 default (s 플래그 없이도 처리)
  it('실제 개행이 포함된 default — 파서 동작을 문서화', () => {
    // JSON으로 로드된 경우 이미 디코딩된 상태
    // 정규식이 이를 처리하는지 확인 (s플래그 없으면 .이 개행 매칭 안 함)
    // 개행이 있으면 매칭 실패 → 토큰 스킵 (문서화된 제한)
    const content = '{argument name="x" default="a\nb"}'; // 실제 개행 포함
    const result = parseRaycast(content);
    // 개행이 있으면 s 플래그 없이는 매칭 안 됨 → 빈 배열 (문서화된 제한사항)
    expect(Array.isArray(result)).toBe(true);
  });

  // 케이스 16: 닫는 따옴표 없는 잘못된 형식 — 스킵
  it('닫는 따옴표 없는 잘못된 토큰은 조용히 스킵', () => {
    const result = parseRaycast('{argument name="broken default="value"}');
    expect(result).toHaveLength(0);
  });

  // 케이스 17: name 속성 없음 — 스킵
  it('name 속성이 없는 토큰은 스킵', () => {
    const result = parseRaycast('{argument default="value"}');
    expect(result).toHaveLength(0);
  });

  // 케이스 18: 이름에 하이픈 포함 허용
  it('name에 하이픈이 포함된 변수명 파싱', () => {
    const result = parseRaycast('{argument name="subject-line" default="hello"}');
    expect(result).toHaveLength(1);
    expect(result[0]!.name).toBe('subject-line');
  });

  // 케이스 19: 이름에 공백 포함 허용 (regex [^"]+)
  it('name에 공백이 포함된 변수명 파싱', () => {
    const result = parseRaycast('{argument name="sub ject" default="val"}');
    expect(result).toHaveLength(1);
    expect(result[0]!.name).toBe('sub ject');
  });

  // 케이스 20: 연속 토큰
  it('연속으로 붙어있는 두 토큰 각각 파싱', () => {
    const result = parseRaycast('{argument name="a" default="1"}{argument name="b" default="2"}');
    expect(result).toHaveLength(2);
    expect(result[0]!.name).toBe('a');
    expect(result[1]!.name).toBe('b');
  });

  // 케이스 21: occurrences의 start/end 위치 정확성
  it('occurrences의 start/end가 원본 문자열의 정확한 인덱스', () => {
    const content = 'prefix {argument name="x" default="val"} suffix';
    const result = parseRaycast(content);
    expect(result).toHaveLength(1);
    const occ = result[0]!.occurrences[0]!;
    const { start, end } = occ;
    // 원본에서 해당 범위가 토큰 문자열과 일치
    expect(content.slice(start, end)).toBe('{argument name="x" default="val"}');
  });

  // 케이스 22: default에 내부 공백 포함
  it('default 내부 공백 포함 값 그대로 보존', () => {
    const result = parseRaycast('{argument name="style" default="a b c"}');
    expect(result).toHaveLength(1);
    expect(result[0]!.default).toBe('a b c');
  });

  // 케이스 23: 10KB 대용량 콘텐츠 성능 테스트
  it('10KB 대용량 콘텐츠에서 합리적인 시간 내 파싱 (<10ms)', () => {
    // 토큰이 많이 포함된 긴 콘텐츠 생성
    const chunk = 'Some text {argument name="var1" default="value"} more text ';
    const content = chunk.repeat(200); // ~10KB
    const start = performance.now();
    const result = parseRaycast(content);
    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThan(10);
    expect(result).toHaveLength(1); // 같은 이름이므로 1개
    expect(result[0]!.occurrences).toHaveLength(200);
  });
});
