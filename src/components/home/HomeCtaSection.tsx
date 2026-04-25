// 홈 CTA 섹션 — 갤러리로 유도하는 마지막 섹션
// layout-spec §CTA 섹션 기반
import { Link } from '@/i18n/navigation';

interface HomeCtaSectionProps {
  headline: string;
  description: string;
  buttonLabel: string;
}

export function HomeCtaSection({
  headline,
  description,
  buttonLabel,
}: HomeCtaSectionProps) {
  return (
    <section className="bg-[var(--color-surface-raised)] py-24 dark:bg-[var(--color-surface-muted)]">
      <div className="mx-auto max-w-[1280px] px-6 text-center">
        {/* 헤드라인 */}
        <h2 className="text-3xl font-bold text-[var(--color-text-primary)]">
          {headline}
        </h2>

        {/* 설명 */}
        <p className="mt-4 text-base leading-relaxed text-[var(--color-text-secondary)] dark:text-[var(--color-text-muted)]">
          {description}
        </p>

        {/* CTA 버튼 — 브랜드 레드 */}
        <div className="mt-8">
          <Link
            href="/projects"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-accent)] px-8 text-sm font-bold text-[var(--color-text-inverse)] transition-colors hover:bg-[var(--color-brand-accent)]/90 focus-visible:outline-none focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-[var(--focus-ring-color)] focus-visible:ring-offset-[var(--focus-ring-offset)]"
          >
            {buttonLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
