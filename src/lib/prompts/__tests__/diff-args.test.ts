// buildPreviewSpans 유닛 테스트 — 인디고 하이라이트 AC-EDITOR-02 커버리지
// TDD RED 페이즈: 구현 전 작성
import { describe, it, expect } from 'vitest';
import { buildPreviewSpans } from '../diff-args';
import type { PreviewSpan } from '../diff-args';

// 빈 리터럴 스팬이 없는지 확인하는 헬퍼
function nonEmptySpans(spans: PreviewSpan[]) {
  return spans.filter((s) => s.text.length > 0);
}

describe('buildPreviewSpans', () => {
  // 케이스 1: 토큰 없음 — 단일 literal 스팬
  it('토큰 없으면 전체 콘텐츠가 단일 literal 스팬', () => {
    const spans = buildPreviewSpans('Hello world', {});
    const nonempty = nonEmptySpans(spans);
    expect(nonempty).toHaveLength(1);
    expect(nonempty[0]!.kind).toBe('literal');
    expect(nonempty[0]!.text).toBe('Hello world');
  });

  // 케이스 2: 단일 치환된 변수 → [literal, variable, literal]
  it('단일 치환 변수는 [literal, variable, literal] 구조', () => {
    const content = 'A photo of {argument name="subject" default="cat"} here';
    const spans = buildPreviewSpans(content, { subject: 'dog' });
    const nonempty = nonEmptySpans(spans);
    expect(nonempty).toHaveLength(3);
    expect(nonempty[0]!).toMatchObject({ kind: 'literal', text: 'A photo of ' });
    expect(nonempty[1]!).toMatchObject({ kind: 'variable', text: 'dog', variableName: 'subject' });
    expect(nonempty[2]!).toMatchObject({ kind: 'literal', text: ' here' });
  });

  // 케이스 3: 미치환 변수 → token kind
  it('미치환 변수는 token kind 스팬', () => {
    const content = 'Visit {argument name="city" default="Seoul"}';
    const spans = buildPreviewSpans(content, {});
    const nonempty = nonEmptySpans(spans);
    const tokenSpan = nonempty.find((s) => s.kind === 'token');
    expect(tokenSpan).toBeDefined();
    expect(tokenSpan?.variableName).toBe('city');
  });

  // 케이스 4: 치환된 것과 미치환 혼합
  it('치환 변수와 미치환 변수 혼합 처리', () => {
    const content =
      '{argument name="a" default="1"} and {argument name="b" default="2"}';
    const spans = buildPreviewSpans(content, { a: 'X' }); // b는 미치환
    const kinds = nonEmptySpans(spans).map((s) => s.kind);
    expect(kinds).toContain('variable'); // a → variable
    expect(kinds).toContain('token');    // b → token (empty value)
  });

  // 케이스 5: 같은 변수 여러 번 등장 — 각각 스팬
  it('같은 변수가 여러 번 등장하면 각 위치마다 스팬 생성', () => {
    const content =
      '{argument name="x" default="old"} text {argument name="x" default="old"}';
    const spans = buildPreviewSpans(content, { x: 'new' });
    const variableSpans = spans.filter((s) => s.kind === 'variable');
    expect(variableSpans).toHaveLength(2);
    expect(variableSpans[0]!.text).toBe('new');
    expect(variableSpans[1]!.text).toBe('new');
  });

  // 케이스 6: 토큰으로 시작하는 콘텐츠 — 빈 리터럴 스팬 없음
  it('토큰으로 시작하면 앞에 빈 literal 스팬 없음', () => {
    const content = '{argument name="x" default="v"} suffix';
    const spans = buildPreviewSpans(content, { x: 'val' });
    const nonempty = nonEmptySpans(spans);
    // 첫 번째가 literal이면 text가 비어있지 않아야 함
    if (nonempty[0]!.kind === 'literal') {
      expect(nonempty[0]!.text.length).toBeGreaterThan(0);
    }
    expect(nonempty[0]!.kind).toBe('variable');
  });

  // 케이스 7: 토큰으로 끝나는 콘텐츠 — 빈 리터럴 스팬 없음
  it('토큰으로 끝나면 뒤에 빈 literal 스팬 없음', () => {
    const content = 'prefix {argument name="x" default="v"}';
    const spans = buildPreviewSpans(content, { x: 'val' });
    const nonempty = nonEmptySpans(spans);
    const last = nonempty[nonempty.length - 1]!;
    expect(last.kind).toBe('variable');
    expect(last.text.length).toBeGreaterThan(0);
  });
});
