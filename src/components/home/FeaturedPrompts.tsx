// Featured 프롬프트 섹션 — 추천 프롬프트 4열 그리드
// layout-spec §Featured 프롬프트 섹션 기반
import { Link } from '@/i18n/navigation';
import { PromptCard } from '@/components/gallery/PromptCard';
import type { Prompt } from '@/types/prompt';

interface FeaturedPromptsProps {
  sectionTitle: string;
  viewAllLabel: string;
  prompts: Prompt[];
  labels: {
    featured: string;
    language: string;
    raycast: string;
  };
}

export function FeaturedPrompts({
  sectionTitle,
  viewAllLabel,
  prompts,
  labels,
}: FeaturedPromptsProps) {
  if (prompts.length === 0) return null;

  return (
    <section className="bg-[var(--color-surface-muted)] py-16 dark:bg-[var(--color-background)]">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* 헤더: 타이틀 + 전체 보기 링크 */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">
            {sectionTitle}
          </h2>
          <Link
            href="/library"
            className="text-sm text-[var(--color-brand-accent)] hover:underline focus-visible:outline-none focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-[var(--focus-ring-color)]"
          >
            {viewAllLabel} →
          </Link>
        </div>

        {/* 4열 그리드 → 태블릿 2열 → 모바일 1열 */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {prompts.map((prompt) => (
            <PromptCard key={prompt.id} prompt={prompt} labels={labels} />
          ))}
        </div>
      </div>
    </section>
  );
}
