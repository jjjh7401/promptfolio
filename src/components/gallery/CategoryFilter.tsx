'use client';
// 카테고리 필터 UI — useCase / style / subject 3축 멀티셀렉트 + 언어 드롭다운
// URL이 단일 소스 (AC-SEARCH-04): 필터 변경 시 router.replace 호출
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/navigation';
import { useSearchParams } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, Globe } from 'lucide-react';
import {
  serializeFilterToSearchParams,
  parseFilterFromSearchParams,
} from '@/lib/prompts/filter';
import { cn } from '@/lib/utils';
import type { PromptCategory } from '@/types/prompt';

interface CategoryFilterProps {
  categories: PromptCategory[];
  locale: string;
}

type Axis = 'useCase' | 'style' | 'subject';

const AXIS_PARAM_MAP: Record<Axis, 'use_cases' | 'styles' | 'subjects'> = {
  useCase: 'use_cases',
  style: 'styles',
  subject: 'subjects',
};

export function CategoryFilter({ categories, locale }: CategoryFilterProps) {
  const t = useTranslations('gallery');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filter = parseFilterFromSearchParams(searchParams);

  // 축별 카테고리 분류
  const byAxis = (axis: Axis) => categories.filter((c) => c.axis === axis);

  // 필터 토글 — URL 업데이트
  const toggleCategory = (axis: Axis, id: string) => {
    const paramKey = AXIS_PARAM_MAP[axis];
    const current: string[] = filter[
      axis === 'useCase' ? 'useCases' : axis === 'style' ? 'styles' : 'subjects'
    ] ?? [];

    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];

    const newFilter = {
      ...filter,
      useCases: axis === 'useCase' ? next : filter.useCases,
      styles: axis === 'style' ? next : filter.styles,
      subjects: axis === 'subject' ? next : filter.subjects,
    };
    // paramKey를 직접 쓰지 않고 newFilter로 직렬화
    void paramKey;

    const qs = serializeFilterToSearchParams(newFilter);
    router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false });
  };

  const setLanguage = (lang: string | null) => {
    const newFilter = {
      ...filter,
      languages: lang ? [lang] : [],
    };
    const qs = serializeFilterToSearchParams(newFilter);
    router.replace(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false });
  };

  const resetFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  const hasActiveFilters =
    (filter.useCases?.length ?? 0) > 0 ||
    (filter.styles?.length ?? 0) > 0 ||
    (filter.subjects?.length ?? 0) > 0 ||
    (filter.languages?.length ?? 0) > 0 ||
    Boolean(filter.q);

  const currentLang = filter.languages?.[0] ?? null;
  const langLabel = currentLang === 'ko' ? '한국어' : currentLang === 'en' ? 'English' : t('filters.languageAll');

  const renderAxis = (axis: Axis, label: string) => {
    const items = byAxis(axis);
    const selectedKey = axis === 'useCase' ? 'useCases' : axis === 'style' ? 'styles' : 'subjects';
    const selected: string[] = filter[selectedKey] ?? [];

    return (
      <div key={axis}>
        <p className="mb-2 text-xs font-medium text-neutral-500">{label}</p>
        <div className="flex flex-wrap gap-1.5">
          {items.map((cat) => {
            const isSelected = selected.includes(cat.id);
            return (
              <button
                key={cat.id}
                onClick={() => toggleCategory(axis, cat.id)}
                aria-pressed={isSelected}
                className="focus-visible:outline-none focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-[var(--focus-ring-color)] focus-visible:ring-offset-[var(--focus-ring-offset)]"
              >
                <Badge
                  variant={isSelected ? 'default' : 'outline'}
                  className={cn(
                    'cursor-pointer text-xs transition-colors',
                    !isSelected && 'hover:bg-neutral-100 dark:hover:bg-neutral-800',
                  )}
                >
                  {locale === 'ko' ? cat.label.ko : cat.label.en}
                </Badge>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 상단 행: 언어 필터 + 초기화 버튼 */}
      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              {langLabel}
              <ChevronDown className="h-3 w-3 opacity-60" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem onClick={() => setLanguage(null)}>
              {t('filters.languageAll')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('ko')}>
              한국어
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('en')}>
              English
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {hasActiveFilters && (
          <Button variant="outline" size="sm" className="text-xs" onClick={resetFilters}>
            {t('empty.reset')}
          </Button>
        )}
      </div>

      {/* 3축 필터 */}
      {renderAxis('useCase', t('filters.useCases'))}
      {renderAxis('style', t('filters.styles'))}
      {renderAxis('subject', t('filters.subjects'))}
    </div>
  );
}
