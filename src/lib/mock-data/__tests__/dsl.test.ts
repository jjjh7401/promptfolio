// DSL 목업 데이터 단위 테스트
import { describe, it, expect } from 'vitest';
import { DSL_SECTIONS, EMPTY_DSL_VALUES, MOCK_AI_SUGGESTION } from '../dsl';
import { MOCK_PROJECTS } from '../projects';

describe('DSL_SECTIONS', () => {
  it('10개 섹션이 있어야 한다', () => {
    expect(DSL_SECTIONS).toHaveLength(10);
  });

  it('올바른 섹션 id를 가져야 한다', () => {
    const expectedIds = ['task', 'visual', 'subject', 'scene', 'layout', 'style', 'lighting', 'color', 'text', 'constraints'];
    const actualIds = DSL_SECTIONS.map((s) => s.id);
    expect(actualIds).toEqual(expectedIds);
  });

  it('각 섹션에 필드가 1개 이상 있어야 한다', () => {
    DSL_SECTIONS.forEach((section) => {
      expect(section.fields.length).toBeGreaterThan(0);
    });
  });
});

describe('EMPTY_DSL_VALUES', () => {
  it('10개 섹션의 주요 키를 모두 포함해야 한다', () => {
    // 각 섹션별 대표 키 확인
    expect('task_type' in EMPTY_DSL_VALUES).toBe(true);
    expect('visual_core_concept' in EMPTY_DSL_VALUES).toBe(true);
    expect('subject_main_subject' in EMPTY_DSL_VALUES).toBe(true);
    expect('scene_location' in EMPTY_DSL_VALUES).toBe(true);
    expect('layout_canvas_type' in EMPTY_DSL_VALUES).toBe(true);
    expect('style_body' in EMPTY_DSL_VALUES).toBe(true);
    expect('lighting_body' in EMPTY_DSL_VALUES).toBe(true);
    expect('color_palette' in EMPTY_DSL_VALUES).toBe(true);
    expect('text_title' in EMPTY_DSL_VALUES).toBe(true);
    expect('constraints_must_include' in EMPTY_DSL_VALUES).toBe(true);
  });

  it('모든 문자열 값이 빈 문자열이어야 한다', () => {
    Object.entries(EMPTY_DSL_VALUES).forEach(([key, value]) => {
      if (key === 'aspect_ratio') return; // 비율은 기본값 '1:1' 유지
      if (typeof value === 'string') {
        expect(value).toBe('');
      }
    });
  });

  it('배열 타입 필드는 빈 배열이어야 한다', () => {
    expect(Array.isArray(EMPTY_DSL_VALUES.visual_aesthetic_keywords)).toBe(true);
    expect((EMPTY_DSL_VALUES.visual_aesthetic_keywords as string[]).length).toBe(0);
    expect(Array.isArray(EMPTY_DSL_VALUES.subject_props)).toBe(true);
    expect((EMPTY_DSL_VALUES.subject_props as string[]).length).toBe(0);
    expect(Array.isArray(EMPTY_DSL_VALUES.constraints_locks)).toBe(true);
    expect((EMPTY_DSL_VALUES.constraints_locks as string[]).length).toBe(0);
  });

  it('aspect_ratio 기본값은 1:1이어야 한다', () => {
    expect(EMPTY_DSL_VALUES.aspect_ratio).toBe('1:1');
  });
});

describe('MOCK_AI_SUGGESTION', () => {
  it('AI 제안 목업이 올바른 구조를 가져야 한다', () => {
    expect(MOCK_AI_SUGGESTION.section).toBe('visual');
    expect(MOCK_AI_SUGGESTION.status).toBe('reviewed');
    expect(Array.isArray(MOCK_AI_SUGGESTION.aesthetic_keywords)).toBe(true);
    expect(typeof MOCK_AI_SUGGESTION.reflectedCount).toBe('number');
  });
});

describe('MOCK_PROJECTS — 빈 배열 (실제 데이터는 projectsStore 사용)', () => {
  it('MOCK_PROJECTS는 빈 배열이다', () => {
    // 목업 데이터 제거됨 — 실제 데이터는 projectsStore (localStorage)에서 관리
    expect(Array.isArray(MOCK_PROJECTS)).toBe(true);
    expect(MOCK_PROJECTS).toHaveLength(0);
  });

  it('존재하지 않는 id는 undefined를 반환해야 한다', () => {
    const found = MOCK_PROJECTS.find((p) => p.id === 'nonexistent-id');
    expect(found).toBeUndefined();
  });
});
