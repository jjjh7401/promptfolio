#!/usr/bin/env tsx
// 프롬프트 인덱스 빌드 CLI 래퍼
// 실제 로직은 src/lib/prompts/build-index.ts에 있음
import { writeFileSync } from 'fs';
import { resolve } from 'path';
import { buildIndex } from '../src/lib/prompts/build-index';

// 프로젝트 루트 기준 경로
const ROOT = resolve(__dirname, '..');
const PROMPTS_DIR = resolve(ROOT, 'content/prompts');
const CATEGORIES_PATH = resolve(ROOT, 'content/categories.json');
const OUTPUT_PATH = resolve(ROOT, 'public/prompt-index.json');

// --validate-only 플래그: 파일 쓰기 없이 검사만
const validateOnly = process.argv.includes('--validate-only');

const result = buildIndex({
  promptsDir: PROMPTS_DIR,
  categoriesPath: CATEGORIES_PATH,
});

if (!result.ok) {
  console.error('빌드 실패: 다음 오류를 수정하세요.\n');
  for (const err of result.errors) {
    console.error(`  ✗ ${err}`);
  }
  process.exit(1);
}

if (!validateOnly) {
  writeFileSync(OUTPUT_PATH, JSON.stringify(result.index, null, 2), 'utf-8');
}

const action = validateOnly ? '검증' : '빌드';
console.log(
  `✓ ${action} 완료: ${result.stats.promptCount}개 프롬프트, ${result.stats.categoryCount}개 카테고리`
);
