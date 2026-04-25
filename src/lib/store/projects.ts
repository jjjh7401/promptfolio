// 프로젝트 localStorage 스토어 — projectsStore 싱글턴
import { LocalCollection } from './local-collection';

export type StoredProjectStatus = 'auto-saved' | 'completed' | 'draft';

/** 영속 가능한 참조 이미지 — File 대신 dataURL로 저장 */
export interface StoredReferenceImage {
  id: string;
  /** data URL — localStorage 저장 가능 */
  src: string;
  label: 'subject' | 'style' | 'composition';
  similarity: number | null;
}

/** AI 제안 카드의 표시 상태 — 자동 생성 시점에 캡처하여 영속 */
export interface StoredAiSuggestion {
  section: 'visual';
  status: 'reviewed' | 'editing' | 'ignored';
  core_concept: string;
  aesthetic_keywords: string[];
  reflectedCount: number;
  totalSections: number;
  inProgress: number;
  ignored: number;
}

export interface StoredProject {
  id: string;
  name: string;
  status: StoredProjectStatus;
  /** Generator DSL 폼 값 */
  dslValues: Record<string, string | string[]>;
  /** 참조 이미지 (data URL) — 5장 한도, 각 1.5MB 이하 권장 */
  referenceImages?: StoredReferenceImage[];
  /** AI 제안 검토 카드 상태 — 자동 생성 직후 표시되는 제안 내용 */
  aiSuggestion?: StoredAiSuggestion | null;
  /** ISO 8601 타임스탬프 */
  createdAt: string;
  updatedAt: string;
  /** UI 표시용 상대 시간 문자열 (저장 시점에 계산) */
  updatedRelative?: string;
  /** Generator 섹션 진행도 */
  sectionProgress?: { current: number; total: number };
}

// @MX:ANCHOR: [AUTO] projectsStore — 프로젝트 영속성 단일 출처
// @MX:REASON: ProjectsGrid, GeneratorView, SaveProjectDialog에서 참조, fan_in >= 3
export const projectsStore = new LocalCollection<StoredProject>('promptfolio.projects.v1');
