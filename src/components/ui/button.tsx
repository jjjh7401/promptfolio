// shadcn/ui Button 컴포넌트 — Pin on AI v2.0.0 토큰 기반
// primary: 브랜드 레드, secondary: 검정, tertiary: 아웃라인
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-[var(--focus-ring-color)] focus-visible:ring-offset-[var(--focus-ring-offset)] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // primary — 브랜드 레드 CTA (저장, 공유, 프롬프트 둘러보기 등)
        default:
          "rounded-[var(--radius-md)] bg-[var(--color-brand-accent)] text-[var(--color-text-inverse)] shadow hover:bg-[var(--color-brand-accent)]/90",
        // secondary — 검정 강조 CTA (복사, AI 자동생성 등)
        secondary:
          "rounded-[var(--radius-md)] bg-[var(--color-text-secondary)] text-[var(--color-text-inverse)] hover:bg-[var(--color-surface-base)]/90",
        // outline — 보조 액션 (보조 CTA, 필터 등)
        outline:
          "rounded-[var(--radius-md)] border border-[var(--color-surface-strong)] bg-[var(--color-surface-muted)] text-[var(--color-text-secondary)] shadow-sm hover:bg-[var(--color-surface-raised)] dark:border-[var(--color-surface-raised)] dark:bg-transparent dark:hover:bg-[var(--color-surface-raised)] dark:text-[var(--color-text-primary)]",
        // ghost — 최소 스타일
        ghost:
          "rounded-[var(--radius-xs)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-text-primary)] dark:hover:bg-[var(--color-surface-raised)] dark:hover:text-[var(--color-text-primary)]",
        // link — 텍스트 링크
        link: "text-[var(--color-text-secondary)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-5 py-[var(--spacing-token-2)]",
        sm: "h-8 rounded-[var(--radius-md)] px-3 text-xs",
        lg: "h-10 rounded-[var(--radius-md)] px-8",
        icon: "h-9 w-9 rounded-[var(--radius-xs)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

// @MX:ANCHOR: [AUTO] Button 컴포넌트 - 프로젝트 전반에서 사용되는 기본 버튼
// @MX:REASON: 모든 인터랙티브 UI 요소의 기반 fan_in >= 3
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
