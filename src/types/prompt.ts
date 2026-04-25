// 프롬프트 도메인 타입 정의 — SPEC §5 기반
// IndexedDB 로컬 저장소 타입은 M1에서 선언만, 구현은 M5에서

// 메인 프롬프트 타입
export interface Prompt {
  id: string;
  title: string;                // 최대 80자
  description: string;          // 카드/SEO 설명
  content: string;              // Raycast {argument name="X" default="Y"} 문법 보존
  language: 'ko' | 'en';
  featured: boolean;
  author?: { name: string; link?: string };
  sourceLink?: string;
  sourceMedia: string[];        // 이미지 URL; 최소 1개
  categories: {
    useCases: string[];
    styles: string[];
    subjects: string[];
  };
  createdAt: string;            // ISO 8601
  needReferenceImages?: boolean;
}

// 프롬프트 카테고리 타입
export interface PromptCategory {
  id: string;                   // kebab-case: 'profile-avatar'
  axis: 'useCase' | 'style' | 'subject';
  label: { ko: string; en: string };
  slug: string;                 // URL-safe; 보통 id와 동일
}

// 로컬 전용 저장소 타입 (IndexedDB) — M1에서 타입만 선언, 구현은 M5
export interface UserCollection {
  id: string;
  promptId: string;
  folder: string;               // 기본값: 'default'
  note?: string;
  variableSnapshot: Record<string, string>;
  starredAt: string;
  lastEditedAt: string;
}

export interface PromptVersion {
  id: string;
  promptId: string;
  variableSnapshot: Record<string, string>;
  changeNote?: string;
  createdAt: string;
}

export interface ShareLinkPayload {
  v: 1;
  slug: string;
  args: Record<string, string>;
  ts: number;
}
