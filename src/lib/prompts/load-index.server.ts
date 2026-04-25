// 서버 전용 프롬프트 인덱스 로더 — 빌드 타임 SSG에서만 실행
// fs를 사용해 public/prompt-index.json을 읽어 캐시
import 'server-only';
import { readFileSync } from 'fs';
import { join } from 'path';
import type { Prompt, PromptCategory } from '@/types/prompt';
export { hasRaycastArgs } from './utils';

// @MX:ANCHOR: [AUTO] 갤러리 SSG 빌드의 진입점 — 여러 서버 컴포넌트에서 호출
// @MX:REASON: 빌드 타임에 모든 페이지가 이 함수를 통해 데이터를 읽음

export interface PromptIndex {
  version: 1;
  generatedAt: string;
  prompts: Prompt[];
  categories: PromptCategory[];
}

// 모듈 레벨 캐시 — Node.js require 캐시와 동일한 효과
let cached: PromptIndex | null = null;

/**
 * public/prompt-index.json 파일을 읽어 파싱된 인덱스를 반환한다.
 * 한 번 읽으면 모듈 레벨에 캐시하여 중복 fs 호출을 방지한다.
 */
export async function loadPromptIndex(): Promise<PromptIndex> {
  if (cached) return cached;

  const filePath = join(process.cwd(), 'public', 'prompt-index.json');
  const raw = readFileSync(filePath, 'utf-8');
  cached = JSON.parse(raw) as PromptIndex;
  return cached;
}
