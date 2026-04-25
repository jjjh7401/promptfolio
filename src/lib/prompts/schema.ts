// 프롬프트 Zod 스키마 — 런타임 유효성 검사
// Zod v4 API 사용
import { z } from 'zod';

// kebab-case 정규식: 소문자, 숫자, 하이픈만 허용, 길이 1-64
const KEBAB_REGEX = /^[a-z0-9][a-z0-9-]*$/;

// https URL 검사 (http 불허)
const httpsUrlSchema = z.string().url().refine(
  (val) => val.startsWith('https://'),
  { message: 'URL은 https://로 시작해야 합니다' }
);

// sourceMedia 항목: 유효한 URL 또는 /로 시작하는 경로
const sourceMediaItemSchema = z.string().refine(
  (val) => {
    if (val.startsWith('/')) return true;
    try {
      new URL(val);
      return true;
    } catch {
      return false;
    }
  },
  { message: '유효한 URL 또는 /로 시작하는 경로여야 합니다' }
);

// 카테고리 축(axis) 타입
const axisSchema = z.enum(['useCase', 'style', 'subject']);

// 프롬프트 스키마
export const promptSchema = z.object({
  // kebab-case, 길이 1-64
  id: z.string()
    .min(1)
    .max(64)
    .regex(KEBAB_REGEX, { message: 'id는 소문자 kebab-case여야 합니다 (^[a-z0-9][a-z0-9-]*$)' }),

  // 제목: 1-80자
  title: z.string().min(1).max(80),

  // 설명: 1-280자
  description: z.string().min(1).max(280),

  // 프롬프트 본문: 비어 있으면 안 됨
  content: z.string().min(1),

  // 언어: ko 또는 en만
  language: z.enum(['ko', 'en']),

  // 주목 여부
  featured: z.boolean(),

  // 작성자: 선택적
  author: z.object({
    name: z.string().min(1).max(40),
    link: httpsUrlSchema.optional(),
  }).optional(),

  // 원본 링크: 선택적 https URL
  sourceLink: httpsUrlSchema.optional(),

  // 이미지 URL 또는 경로: 최소 1개
  sourceMedia: z.array(sourceMediaItemSchema).min(1),

  // 카테고리: 각 축 최소 1개 이상
  categories: z.object({
    useCases: z.array(z.string().regex(KEBAB_REGEX)).min(1),
    styles: z.array(z.string().regex(KEBAB_REGEX)).min(1),
    subjects: z.array(z.string().regex(KEBAB_REGEX)).min(1),
  }),

  // ISO 8601 datetime
  createdAt: z.iso.datetime(),

  // 참조 이미지 필요 여부: 선택적
  needReferenceImages: z.boolean().optional(),
});

// 카테고리 스키마
export const promptCategorySchema = z.object({
  // kebab-case, 길이 1-64
  id: z.string()
    .min(1)
    .max(64)
    .regex(KEBAB_REGEX, { message: 'id는 소문자 kebab-case여야 합니다' }),

  // 카테고리 축
  axis: axisSchema,

  // 한국어/영어 레이블: 각 1-40자
  label: z.object({
    ko: z.string().min(1).max(40),
    en: z.string().min(1).max(40),
  }),

  // URL-safe 슬러그
  slug: z.string()
    .min(1)
    .max(64)
    .regex(KEBAB_REGEX, { message: 'slug는 소문자 kebab-case여야 합니다' }),
});

// 파일 수준 스키마: 배열
export const promptsFileSchema = z.array(promptSchema);
export const categoriesFileSchema = z.array(promptCategorySchema);

// 타입 추론 내보내기
export type PromptInput = z.infer<typeof promptSchema>;
export type PromptCategoryInput = z.infer<typeof promptCategorySchema>;
