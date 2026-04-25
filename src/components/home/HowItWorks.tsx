// How it Works 섹션 — 60초 TTFC 4단계 설명
// layout-spec §How it Works 섹션 기반
import { Search, Edit2, Copy, Sparkles } from 'lucide-react';

interface Step {
  step: number;
  title: string;
  description: string;
}

interface HowItWorksProps {
  sectionTitle: string;
  steps: Step[];
}

// 아이콘 매핑 — copy.json steps 순서 기준
const STEP_ICONS = [Search, Edit2, Copy, Sparkles];

export function HowItWorks({ sectionTitle, steps }: HowItWorksProps) {
  return (
    <section
      id="how-it-works"
      className="bg-[var(--color-surface-raised)] py-24 dark:bg-[var(--color-surface-muted)]"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        {/* 섹션 타이틀 */}
        <h2 className="text-center text-2xl font-semibold text-[var(--color-text-primary)]">
          {sectionTitle}
        </h2>

        {/* 4열 스텝 그리드 */}
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, idx) => {
            const Icon = STEP_ICONS[idx] ?? Search;
            return (
              <div key={step.step} className="flex flex-col items-start gap-3">
                {/* 스텝 번호 + 아이콘 */}
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-base)] text-sm font-bold text-[var(--color-text-inverse)] dark:bg-[var(--color-text-primary)] dark:text-[var(--color-text-inverse)]">
                    {step.step}
                  </span>
                  <Icon
                    className="h-5 w-5 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                </div>

                {/* 제목 */}
                <h3 className="text-base font-semibold text-[var(--color-text-primary)]">
                  {step.title}
                </h3>

                {/* 설명 */}
                <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
