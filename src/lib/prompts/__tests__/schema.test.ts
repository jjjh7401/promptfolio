// 프롬프트 스키마 유효성 검사 테스트 — RED 단계 먼저 작성
import { describe, it, expect } from 'vitest';
import {
  promptSchema,
  promptCategorySchema,
  promptsFileSchema,
  categoriesFileSchema,
} from '../schema';

// 유효한 최소 프롬프트 픽스처
const validMinimalPrompt = {
  id: 'test-prompt',
  title: '테스트 프롬프트',
  description: '테스트용 설명',
  content: 'A portrait of {argument name="subject" default="a person"}',
  language: 'ko' as const,
  featured: false,
  sourceMedia: ['/images/test.png'],
  categories: {
    useCases: ['profile-avatar'],
    styles: ['photography'],
    subjects: ['portrait-selfie'],
  },
  createdAt: '2026-04-12T09:00:00Z',
};

// 유효한 전체 필드 프롬프트 픽스처
const validFullPrompt = {
  ...validMinimalPrompt,
  author: { name: 'Test Author', link: 'https://example.com' },
  sourceLink: 'https://example.com/source',
  needReferenceImages: true,
};

describe('promptSchema', () => {
  // 케이스 1: 유효한 최소 프롬프트 통과
  it('유효한 최소 프롬프트를 통과시킨다', () => {
    const result = promptSchema.safeParse(validMinimalPrompt);
    expect(result.success).toBe(true);
  });

  // 케이스 2: 선택적 필드를 포함한 전체 프롬프트 통과
  it('선택적 필드를 포함한 전체 프롬프트를 통과시킨다', () => {
    const result = promptSchema.safeParse(validFullPrompt);
    expect(result.success).toBe(true);
  });

  // 케이스 3: 80자 초과 제목 거부
  it('80자를 초과하는 제목을 거부한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      title: 'A'.repeat(81),
    });
    expect(result.success).toBe(false);
  });

  // 케이스 4: kebab-case가 아닌 id 거부
  it('kebab-case가 아닌 id를 거부한다 - 공백 포함', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      id: 'Has Spaces',
    });
    expect(result.success).toBe(false);
  });

  it('kebab-case가 아닌 id를 거부한다 - 카멜케이스', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      id: 'HasCamel',
    });
    expect(result.success).toBe(false);
  });

  // 케이스 5: ko/en 이외의 언어 거부
  it('ko/en 이외의 language 값을 거부한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      language: 'ja',
    });
    expect(result.success).toBe(false);
  });

  // 케이스 6: sourceMedia 빈 배열 거부
  it('sourceMedia 빈 배열을 거부한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      sourceMedia: [],
    });
    expect(result.success).toBe(false);
  });

  // 케이스 7: categories.useCases 빈 배열 거부
  it('categories.useCases 빈 배열을 거부한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      categories: { ...validMinimalPrompt.categories, useCases: [] },
    });
    expect(result.success).toBe(false);
  });

  // 케이스 8: ISO 형식이 아닌 createdAt 거부
  it('ISO 8601 형식이 아닌 createdAt을 거부한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      createdAt: '2026/04/12 09:00',
    });
    expect(result.success).toBe(false);
  });

  // 케이스 9: https가 아닌 author.link 거부
  it('https가 아닌 author.link를 거부한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      author: { name: 'Author', link: 'http://example.com' },
    });
    expect(result.success).toBe(false);
  });

  // 추가: author.link 없이 author.name만 있으면 통과
  it('author.link 없이 author.name만 있으면 통과한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      author: { name: 'Author' },
    });
    expect(result.success).toBe(true);
  });

  // 추가: sourceMedia에 유효한 URL 허용
  it('sourceMedia에 유효한 https URL을 허용한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      sourceMedia: ['https://example.com/image.png'],
    });
    expect(result.success).toBe(true);
  });

  // 추가: 설명 280자 초과 거부
  it('280자를 초과하는 description을 거부한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      description: 'A'.repeat(281),
    });
    expect(result.success).toBe(false);
  });

  // 추가: id 길이 64 초과 거부
  it('64자를 초과하는 id를 거부한다', () => {
    const result = promptSchema.safeParse({
      ...validMinimalPrompt,
      id: 'a'.repeat(65),
    });
    expect(result.success).toBe(false);
  });
});

describe('promptCategorySchema', () => {
  // 케이스 10: 유효한 카테고리 통과
  it('유효한 카테고리를 통과시킨다', () => {
    const result = promptCategorySchema.safeParse({
      id: 'profile-avatar',
      axis: 'useCase',
      label: { ko: '프로필/아바타', en: 'Profile/Avatar' },
      slug: 'profile-avatar',
    });
    expect(result.success).toBe(true);
  });

  // 케이스 10-2: 유효하지 않은 axis 거부
  it('유효하지 않은 axis 값을 거부한다', () => {
    const result = promptCategorySchema.safeParse({
      id: 'profile-avatar',
      axis: 'invalid',
      label: { ko: '프로필/아바타', en: 'Profile/Avatar' },
      slug: 'profile-avatar',
    });
    expect(result.success).toBe(false);
  });

  // 케이스 11: label.ko 또는 label.en 누락 거부
  it('label.ko가 누락되면 거부한다', () => {
    const result = promptCategorySchema.safeParse({
      id: 'profile-avatar',
      axis: 'useCase',
      label: { en: 'Profile/Avatar' },
      slug: 'profile-avatar',
    });
    expect(result.success).toBe(false);
  });

  it('label.en이 누락되면 거부한다', () => {
    const result = promptCategorySchema.safeParse({
      id: 'profile-avatar',
      axis: 'useCase',
      label: { ko: '프로필/아바타' },
      slug: 'profile-avatar',
    });
    expect(result.success).toBe(false);
  });
});

describe('promptsFileSchema', () => {
  it('프롬프트 배열을 통과시킨다', () => {
    const result = promptsFileSchema.safeParse([validMinimalPrompt]);
    expect(result.success).toBe(true);
  });
});

describe('categoriesFileSchema', () => {
  it('카테고리 배열을 통과시킨다', () => {
    const result = categoriesFileSchema.safeParse([
      {
        id: 'profile-avatar',
        axis: 'useCase',
        label: { ko: '프로필/아바타', en: 'Profile/Avatar' },
        slug: 'profile-avatar',
      },
    ]);
    expect(result.success).toBe(true);
  });
});
