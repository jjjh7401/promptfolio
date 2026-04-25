'use client';
// 갤러리 뷰 클라이언트 컴포넌트 — 필터 상태 + URL 동기화 + 빈 상태 처리
// URL이 단일 소스 (AC-SEARCH-04): SSR 초기 결과 + 클라이언트 필터 변경 반영
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { MasonryGrid } from './MasonryGrid';
import { CategoryFilter } from './CategoryFilter';
import { filterPrompts, parseFilterFromSearchParams } from '@/lib/prompts/filter';
import type { Prompt, PromptCategory } from '@/types/prompt';

interface GalleryViewProps {
  allPrompts: Prompt[];
  categories: PromptCategory[];
  locale: string;
}

export function GalleryView({ allPrompts, categories, locale }: GalleryViewProps) {
  const t = useTranslations('gallery');
  const searchParams = useSearchParams();

  // URL 파라미터 기반 필터 적용 — SSR과 CSR 동일 로직 (AC-SEARCH-04)
  const filter = parseFilterFromSearchParams(searchParams);
  const filtered = filterPrompts(allPrompts, filter);

  const hasActiveFilters =
    (filter.useCases?.length ?? 0) > 0 ||
    (filter.styles?.length ?? 0) > 0 ||
    (filter.subjects?.length ?? 0) > 0 ||
    (filter.languages?.length ?? 0) > 0 ||
    Boolean(filter.q);

  return (
    <div className="space-y-6">
      {/* 필터 섹션 */}
      <CategoryFilter categories={categories} locale={locale} />

      {/* 갤러리 그리드 또는 빈 상태 */}
      {filtered.length === 0 ? (
        // AC-SEARCH-05: 빈 상태 UI + 필터 초기화 버튼
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-lg font-medium text-neutral-600 dark:text-neutral-400">
            {t('empty.title')}
          </p>
          {hasActiveFilters && (
            <button
              onClick={() => {
                // URL에서 필터 파라미터 제거
                window.history.replaceState({}, '', window.location.pathname);
                window.location.reload();
              }}
              className="mt-4 text-sm text-[var(--color-brand-accent)] hover:underline"
            >
              {t('empty.reset')}
            </button>
          )}
        </div>
      ) : (
        <MasonryGrid
          prompts={filtered}
          labels={{
            featured: t('badge.featured'),
            language: (lang) =>
              lang === 'ko' ? t('badge.language.ko') : t('badge.language.en'),
            raycast: t('badge.raycast'),
          }}
        />
      )}
    </div>
  );
}
