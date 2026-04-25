// substitute 유닛 테스트 — AC-EDITOR-05 커버리지
// TDD RED 페이즈: 구현 전 작성
import { describe, it, expect } from 'vitest';
import { substitute } from '../substitute';

describe('substitute', () => {
  // 케이스 1: 빈 콘텐츠
  it('빈 콘텐츠면 빈 문자열 반환', () => {
    expect(substitute('', {})).toBe('');
  });

  // 케이스 2: 토큰 없음 — 원본 그대로
  it('토큰 없는 콘텐츠는 변경 없이 반환', () => {
    const content = 'Hello world';
    expect(substitute(content, {})).toBe(content);
  });

  // 케이스 3: 단일 변수 치환
  it('단일 변수를 값으로 치환', () => {
    const content = 'A photo of {argument name="subject" default="a cat"}';
    const result = substitute(content, { subject: 'a dog' });
    expect(result).toBe('A photo of a dog');
  });

  // 케이스 4: 같은 이름의 변수가 여러 번 등장 — 모두 동일한 값으로 치환
  it('같은 이름 변수가 여러 위치에 있으면 모두 같은 값으로 치환', () => {
    const content =
      '{argument name="x" default="old"} and {argument name="x" default="old"}';
    const result = substitute(content, { x: 'new' });
    expect(result).toBe('new and new');
  });

  // 케이스 5: 서로 다른 변수들 각각 치환
  it('서로 다른 변수들 각각 개별 값으로 치환', () => {
    const content =
      '{argument name="a" default="1"} + {argument name="b" default="2"}';
    const result = substitute(content, { a: 'X', b: 'Y' });
    expect(result).toBe('X + Y');
  });

  // 케이스 6: args에 없는 변수 — 원본 토큰 유지
  it('args에 없는 변수는 원본 토큰 그대로 유지', () => {
    const content = '{argument name="unknown" default="val"}';
    const result = substitute(content, {});
    expect(result).toBe('{argument name="unknown" default="val"}');
  });

  // 케이스 7: 빈 문자열 값 — 원본 토큰 유지 (AC-EDITOR-05)
  it('빈 문자열 값은 치환하지 않고 원본 토큰 유지 (AC-EDITOR-05)', () => {
    const content = '{argument name="city" default="Seoul"}';
    const result = substitute(content, { city: '' });
    expect(result).toBe('{argument name="city" default="Seoul"}');
  });

  // 케이스 8: default 없는 변수에 값 제공 시 치환
  it('default 없는 변수도 값이 있으면 치환됨', () => {
    const content = '{argument name="prompt"}';
    const result = substitute(content, { prompt: 'my prompt' });
    expect(result).toBe('my prompt');
  });

  // 케이스 9: 치환 값에 {argument...} 구문 포함 — 재파싱 없음
  it('치환 값에 argument 구문이 포함되어도 재파싱하지 않음', () => {
    const content = '{argument name="template" default="base"}';
    const result = substitute(content, {
      template: '{argument name="nested" default="x"}',
    });
    // 재파싱 없이 그대로 삽입됨
    expect(result).toBe('{argument name="nested" default="x"}');
  });

  // 케이스 10: 특수 regex 문자 포함 치환 값 ($&, $1 등)
  it('치환 값에 $& 같은 특수 regex 문자가 있어도 리터럴로 처리', () => {
    const content = '{argument name="x" default="val"}';
    const result = substitute(content, { x: '$& is money' });
    expect(result).toBe('$& is money');
  });

  // 케이스 11: 공백만 있는 값 — 비어있지 않으므로 치환
  it('공백만 있는 값은 비어있지 않으므로 치환됨', () => {
    const content = '{argument name="gap" default="none"}';
    const result = substitute(content, { gap: '   ' });
    expect(result).toBe('   ');
  });

  // 케이스 12: 유니코드(한국어, 이모지) 치환값
  it('한국어와 이모지 치환값이 올바르게 삽입됨', () => {
    const content = '{argument name="subject" default="woman"}';
    const result = substitute(content, { subject: '사려 깊은 여성 😊' });
    expect(result).toBe('사려 깊은 여성 😊');
  });
});
