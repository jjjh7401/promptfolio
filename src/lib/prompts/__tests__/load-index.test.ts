// load-index.server.ts / utils.ts 유닛 테스트
import { describe, it, expect } from 'vitest';
import { hasRaycastArgs } from '../utils';

// loadPromptIndex 자체는 fs 의존성(서버 전용) — Node 환경 테스트
describe('hasRaycastArgs', () => {
  it('Raycast argument 문법이 있으면 true를 반환한다', () => {
    const content = 'A photo of {argument name="subject" default="a cat"}';
    expect(hasRaycastArgs(content)).toBe(true);
  });

  it('{argument 가 없으면 false를 반환한다', () => {
    const content = 'A simple portrait with no arguments';
    expect(hasRaycastArgs(content)).toBe(false);
  });

  it('{argument}가 단독으로 있어도 true를 반환한다', () => {
    // {argument} — 단어 경계 \b 뒤 공백/괄호 등으로 끝남
    const content = 'Check {argument} here';
    expect(hasRaycastArgs(content)).toBe(true);
  });
});
