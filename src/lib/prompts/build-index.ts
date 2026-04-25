// 프롬프트 인덱스 빌드 로직 — 순수 함수, CLI 래퍼에서 호출
// 네트워크 요청 없음, Node.js fs만 사용
import { readFileSync, readdirSync } from 'fs';
import { join, basename } from 'path';
import { promptSchema, categoriesFileSchema } from './schema';
import type { PromptInput, PromptCategoryInput } from './schema';

// 빌드 결과 타입
export type BuildResult =
  | { ok: true; index: PromptIndex; stats: BuildStats }
  | { ok: false; errors: string[] };

// 인덱스 파일 구조
export interface PromptIndex {
  version: 1;
  generatedAt: string;
  prompts: PromptInput[];
  categories: PromptCategoryInput[];
}

// 빌드 통계
export interface BuildStats {
  promptCount: number;
  categoryCount: number;
}

// buildIndex 옵션
export interface BuildIndexOptions {
  promptsDir: string;
  categoriesPath: string;
}

/**
 * 콘텐츠 디렉토리를 읽어 프롬프트 인덱스를 빌드한다.
 * - 유효성 검사 실패 시 ok: false 반환
 * - 중복 id 감지 시 ok: false 반환
 * - 카테고리 참조 무결성 위반 시 ok: false 반환
 */
export function buildIndex(options: BuildIndexOptions): BuildResult {
  const { promptsDir, categoriesPath } = options;
  const errors: string[] = [];

  // 카테고리 로드 및 유효성 검사
  let categories: PromptCategoryInput[] = [];
  try {
    const raw = JSON.parse(readFileSync(categoriesPath, 'utf-8'));
    // 단일 객체인 경우 배열로 감싸기
    const arr = Array.isArray(raw) ? raw : [raw];
    const result = categoriesFileSchema.safeParse(arr);
    if (!result.success) {
      const errs = result.error.issues.map(
        (e) => `${categoriesPath}: categories[${e.path.join('.')}] — ${e.message}`
      );
      errors.push(...errs);
    } else {
      categories = result.data;
    }
  } catch (err) {
    errors.push(`${categoriesPath}: 파일 읽기/파싱 실패 — ${String(err)}`);
  }

  // categories.json 읽기 실패 시 조기 반환
  if (errors.length > 0) {
    return { ok: false, errors };
  }

  // 카테고리 ID 셋 (참조 무결성 검사용)
  const categoryIds = new Set(categories.map((c) => c.id));

  // 프롬프트 파일 읽기
  let files: string[];
  try {
    files = readdirSync(promptsDir)
      .filter((f) => f.endsWith('.json'))
      .sort();
  } catch (err) {
    errors.push(`${promptsDir}: 디렉토리 읽기 실패 — ${String(err)}`);
    return { ok: false, errors };
  }

  const prompts: PromptInput[] = [];
  const seenIds = new Map<string, string>(); // id → 첫 번째 파일명

  for (const file of files) {
    const filePath = join(promptsDir, file);
    const fileName = basename(file);

    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(filePath, 'utf-8'));
    } catch (err) {
      errors.push(`${fileName}: 파일 읽기/파싱 실패 — ${String(err)}`);
      continue;
    }

    // Zod 유효성 검사
    const result = promptSchema.safeParse(raw);
    if (!result.success) {
      const errs = result.error.issues.map(
        (e) => `${fileName}: [${e.path.join('.')}] — ${e.message}`
      );
      errors.push(...errs);
      continue;
    }

    const prompt = result.data;

    // 중복 id 검사
    if (seenIds.has(prompt.id)) {
      errors.push(
        `${fileName}: 중복 id "${prompt.id}" (처음 발견: ${seenIds.get(prompt.id)})`
      );
      continue;
    }
    seenIds.set(prompt.id, fileName);

    // 카테고리 참조 무결성 검사
    const allRefs = [
      ...prompt.categories.useCases,
      ...prompt.categories.styles,
      ...prompt.categories.subjects,
    ];
    const missingRefs = allRefs.filter((ref) => !categoryIds.has(ref));
    if (missingRefs.length > 0) {
      errors.push(
        `${fileName}: 카테고리에 없는 id 참조 — ${missingRefs.join(', ')}`
      );
      continue;
    }

    prompts.push(prompt);
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const index: PromptIndex = {
    version: 1,
    generatedAt: new Date().toISOString(),
    prompts,
    categories,
  };

  return {
    ok: true,
    index,
    stats: {
      promptCount: prompts.length,
      categoryCount: categories.length,
    },
  };
}
