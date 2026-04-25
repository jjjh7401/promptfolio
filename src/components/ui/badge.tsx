// shadcn/ui Badge 컴포넌트 — Pin on AI v2.0.0 토큰 기반
// 인디고/앰버 변형 제거, 그레이스케일 + 브랜드 레드 체계
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-accent)] focus:ring-offset-2",
  {
    variants: {
      variant: {
        // 기본: 검정 배경 + 흰 텍스트 (emphasis 칩)
        default:
          "border-transparent bg-[var(--color-surface-base)] text-[var(--color-text-inverse)] hover:bg-[var(--color-text-secondary)]",
        // 보조: 그레이스케일 아웃라인
        secondary:
          "border-transparent bg-[var(--color-surface-strong)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-strong)]/80 dark:bg-[var(--color-surface-raised)] dark:text-[var(--color-text-primary)]",
        // 아웃라인: 테두리만 있는 칩
        outline:
          "border-[var(--color-surface-strong)] text-[var(--color-text-secondary)] dark:border-[var(--color-surface-raised)] dark:text-[var(--color-text-primary)]",
        // Featured: 브랜드 레드 (앰버 대체)
        featured:
          "border-transparent bg-[var(--color-brand-accent)] text-[var(--color-text-inverse)] hover:bg-[var(--color-brand-accent)]/90",
        // Raycast: 검정 아웃라인 emphasis
        raycast:
          "border-[var(--color-surface-base)] text-[var(--color-text-primary)] dark:border-[var(--color-surface-strong)] dark:text-[var(--color-text-primary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
