// 템플릿 목업 데이터 — DEPRECATED
// 실제 데이터는 src/lib/store/templates.ts (templatesStore) 사용
// 하위 호환성을 위해 빈 배열 유지

export interface MockTemplate {
  id: string;
  title: string;
  thumbSrc?: string;
  ownership: 'official' | 'mine';
  usageCount: number;
  tags: string[];
}

// @MX:NOTE: [AUTO] MOCK_TEMPLATES 빈 배열 — 실제 데이터는 templatesStore 참조
export const MOCK_TEMPLATES: MockTemplate[] = [];

export const OFFICIAL_TEMPLATES: MockTemplate[] = [];
export const MY_TEMPLATES: MockTemplate[] = [];
