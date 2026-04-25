// buildIndex 통합 테스트 — RED 단계 먼저 작성
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, writeFileSync, rmSync, mkdtempSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { buildIndex } from '../../src/lib/prompts/build-index';

// 유효한 카테고리 픽스처
const validCategory = {
  id: 'profile-avatar',
  axis: 'useCase',
  label: { ko: '프로필/아바타', en: 'Profile/Avatar' },
  slug: 'profile-avatar',
};

// 유효한 프롬프트 픽스처
const makeValidPrompt = (id: string) => ({
  id,
  title: `테스트 프롬프트 ${id}`,
  description: '테스트용 설명입니다.',
  content: 'A portrait of {argument name="subject" default="a person"}',
  language: 'ko',
  featured: false,
  sourceMedia: ['/images/test.png'],
  categories: {
    useCases: ['profile-avatar'],
    styles: ['photography'],
    subjects: ['portrait-selfie'],
  },
  createdAt: '2026-04-12T09:00:00Z',
});

// 유효한 카테고리: photography, portrait-selfie도 필요
const allCategories = [
  validCategory,
  { id: 'photography', axis: 'style', label: { ko: '사진', en: 'Photography' }, slug: 'photography' },
  { id: 'portrait-selfie', axis: 'subject', label: { ko: '인물/셀피', en: 'Portrait/Selfie' }, slug: 'portrait-selfie' },
];

let tempDir: string;

beforeEach(() => {
  // 테스트마다 임시 디렉토리 생성
  tempDir = mkdtempSync(join(tmpdir(), 'build-index-test-'));
  mkdirSync(join(tempDir, 'prompts'));
});

afterEach(() => {
  // 임시 디렉토리 정리
  rmSync(tempDir, { recursive: true, force: true });
});

describe('buildIndex', () => {
  // 성공 케이스: 유효한 프롬프트와 카테고리로 인덱스 생성
  it('유효한 데이터로 인덱스를 성공적으로 생성한다', () => {
    const categoriesPath = join(tempDir, 'categories.json');
    writeFileSync(categoriesPath, JSON.stringify(allCategories));
    writeFileSync(
      join(tempDir, 'prompts', 'ko-001.json'),
      JSON.stringify(makeValidPrompt('test-prompt-01'))
    );

    const result = buildIndex({
      promptsDir: join(tempDir, 'prompts'),
      categoriesPath,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.index.version).toBe(1);
      expect(result.index.prompts).toHaveLength(1);
      expect(result.index.categories).toHaveLength(3);
      expect(result.index.generatedAt).toBeTruthy();
    }
  });

  // 실패 케이스: 유효하지 않은 프롬프트
  it('유효하지 않은 프롬프트 파일에서 에러를 반환한다', () => {
    const categoriesPath = join(tempDir, 'categories.json');
    writeFileSync(categoriesPath, JSON.stringify(allCategories));
    writeFileSync(
      join(tempDir, 'prompts', 'bad.json'),
      JSON.stringify({ id: 'bad', title: 'A'.repeat(100) }) // 제목 80자 초과
    );

    const result = buildIndex({
      promptsDir: join(tempDir, 'prompts'),
      categoriesPath,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('bad.json');
    }
  });

  // 실패 케이스: 중복 id
  it('중복된 프롬프트 id에서 에러를 반환한다', () => {
    const categoriesPath = join(tempDir, 'categories.json');
    writeFileSync(categoriesPath, JSON.stringify(allCategories));
    writeFileSync(
      join(tempDir, 'prompts', 'ko-001.json'),
      JSON.stringify(makeValidPrompt('duplicate-id'))
    );
    writeFileSync(
      join(tempDir, 'prompts', 'ko-002.json'),
      JSON.stringify(makeValidPrompt('duplicate-id'))
    );

    const result = buildIndex({
      promptsDir: join(tempDir, 'prompts'),
      categoriesPath,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.includes('duplicate-id'))).toBe(true);
    }
  });

  // 실패 케이스: 카테고리 참조 무결성
  it('카테고리에 없는 id를 참조하면 에러를 반환한다', () => {
    const categoriesPath = join(tempDir, 'categories.json');
    writeFileSync(categoriesPath, JSON.stringify([validCategory])); // photography, portrait-selfie 없음
    writeFileSync(
      join(tempDir, 'prompts', 'ko-001.json'),
      JSON.stringify(makeValidPrompt('ref-test'))
    );

    const result = buildIndex({
      promptsDir: join(tempDir, 'prompts'),
      categoriesPath,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.includes('photography') || e.includes('portrait-selfie'))).toBe(true);
    }
  });

  // 성공 케이스: 여러 프롬프트
  it('여러 프롬프트 파일을 올바르게 집계한다', () => {
    const categoriesPath = join(tempDir, 'categories.json');
    writeFileSync(categoriesPath, JSON.stringify(allCategories));
    for (let i = 1; i <= 3; i++) {
      writeFileSync(
        join(tempDir, 'prompts', `ko-00${i}.json`),
        JSON.stringify(makeValidPrompt(`prompt-${i.toString().padStart(3, '0')}`))
      );
    }

    const result = buildIndex({
      promptsDir: join(tempDir, 'prompts'),
      categoriesPath,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.index.prompts).toHaveLength(3);
    }
  });
});
