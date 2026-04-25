// 홈 히어로 섹션 — split-left 레이아웃 (layout-spec §라우트 1)
// 좌: 7/12열 카피 + CTA, 우: 5/12열 2×2 샘플 미니 Masonry
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import type { Prompt } from '@/types/prompt';

interface HeroProps {
  headline: string;
  subhead: string;
  ctaPrimary: string;
  ctaSecondary: string;
  sampleGridCaption: string;
  previewPrompts: Prompt[];
}

export function Hero({
  headline,
  subhead,
  ctaPrimary,
  ctaSecondary,
  sampleGridCaption,
  previewPrompts,
}: HeroProps) {
  return (
    <section className="mx-auto max-w-[1280px] px-6 py-24 md:py-32">
      <div className="flex flex-col gap-12 lg:flex-row lg:items-center">
        {/* 좌측: 7/12열 카피 + CTA */}
        <div className="flex flex-1 flex-col gap-6 lg:max-w-[calc(7/12*100%)]">
          {/* 헤드라인 — font.size.lg (36px), tight, bold */}
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-[var(--color-text-primary)] lg:text-5xl">
            {headline}
          </h1>

          {/* 서브헤드 — text.secondary, relaxed */}
          <p
            className="text-base leading-relaxed text-[var(--color-text-secondary)] dark:text-[var(--color-text-muted)]"
            style={{ lineHeight: 'var(--line-height-relaxed)' }}
          >
            {subhead}
          </p>

          {/* CTA 버튼 그룹 */}
          <div className="flex flex-wrap gap-3">
            {/* Primary CTA — 브랜드 레드 */}
            <Link
              href="/projects"
              className="inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-accent)] px-5 text-sm font-bold text-[var(--color-text-inverse)] transition-colors hover:bg-[var(--color-brand-accent)]/90 focus-visible:outline-none focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-[var(--focus-ring-color)] focus-visible:ring-offset-[var(--focus-ring-offset)]"
            >
              {ctaPrimary}
            </Link>

            {/* Secondary CTA — 아웃라인 */}
            <Link
              href="#how-it-works"
              className="inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-surface-strong)] bg-transparent px-5 text-sm font-bold text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface-raised)] focus-visible:outline-none focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-[var(--focus-ring-color)] focus-visible:ring-offset-[var(--focus-ring-offset)] dark:border-[var(--color-surface-raised)] dark:text-[var(--color-text-primary)]"
            >
              {ctaSecondary}
            </Link>
          </div>
        </div>

        {/* 우측: 5/12열 2×2 샘플 미니 Masonry */}
        {previewPrompts.length > 0 && (
          <div className="flex-1 lg:max-w-[calc(5/12*100%)]">
            <p className="mb-3 text-xs text-[var(--color-text-muted)]">{sampleGridCaption}</p>
            <div className="grid grid-cols-2 gap-3">
              {previewPrompts.slice(0, 4).map((prompt) => (
                <Link
                  key={prompt.id}
                  href={`/p/${prompt.id}`}
                  className="group overflow-hidden rounded-[var(--radius-xs)] border border-[var(--color-surface-strong)] bg-[var(--color-surface-raised)] focus-visible:outline-none focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-[var(--focus-ring-color)] dark:border-[var(--color-surface-raised)]"
                  aria-label={prompt.title}
                >
                  {prompt.sourceMedia[0] && (
                    <div className="relative aspect-square w-full overflow-hidden bg-[var(--color-surface-strong)] dark:bg-[var(--color-surface-raised)]">
                      <Image
                        src={prompt.sourceMedia[0]}
                        alt={prompt.description || prompt.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(min-width: 1024px) 15vw, (min-width: 768px) 25vw, 50vw"
                      />
                    </div>
                  )}
                  <div className="p-2">
                    <p className="line-clamp-1 text-xs font-medium text-[var(--color-text-secondary)] dark:text-[var(--color-text-primary)]">
                      {prompt.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
