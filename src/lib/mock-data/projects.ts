// 프로젝트 목업 데이터 — DEPRECATED
// 실제 데이터는 src/lib/store/projects.ts (projectsStore) 사용
// 하위 호환성을 위해 빈 배열 유지

export interface MockProject {
  id: string;
  name: string;
  thumbSrc?: string;
  status: 'auto-saved' | 'completed' | 'draft';
  updatedRelative: { ko: string; en: string };
  sectionProgress: { current: number; total: number };
}

// @MX:NOTE: [AUTO] MOCK_PROJECTS 빈 배열 — 실제 데이터는 projectsStore 참조
export const MOCK_PROJECTS: MockProject[] = [];

/** @deprecated projectsStore.get(id) 사용 */
export function findProjectById(_id: string): MockProject | undefined {
  return undefined;
}
