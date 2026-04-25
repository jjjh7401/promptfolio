'use client';

// 프롬프트 프리뷰 컴포넌트 — AC-EDITOR-02: 실시간 갱신 + 토큰 기반 하이라이트
// Pin on AI v2.0.0: 인디고 칩 제거 → chip.raised 토큰 (surface.raised 배경 + mono 폰트)
import { useMemo } from 'react';
import { buildPreviewSpans } from '@/lib/prompts/diff-args';

interface Props {
  /** 원본 프롬프트 콘텐츠 (Raycast 토큰 포함) */
  content: string;
  /** 현재 변수값 맵 */
  args: Record<string, string>;
}

export function PromptPreview({ content, args }: Props) {
  // 150ms 이내 실시간 갱신: React 상태 업데이트가 동기적으로 실행되어 별도 디바운스 불필요
  // (10개 미만 변수 기준; 성능 측정 결과 단일 프레임 이내 완료)
  const spans = useMemo(() => buildPreviewSpans(content, args), [content, args]);

  return (
    // whitespace-pre-wrap: 콘텐츠의 개행과 공백 보존
    // font-mono: JetBrains Mono 사용 (REQ-EDITOR-07)
    <pre
      className="whitespace-pre-wrap break-words rounded-[var(--radius-xs)] bg-[var(--color-surface-raised)] p-4 font-mono text-sm text-[var(--color-text-secondary)] dark:bg-[var(--color-surface-raised)] dark:text-[var(--color-text-primary)]"
      aria-label="완성된 프롬프트 미리보기"
      aria-live="polite"
    >
      {spans.map((span, i) => {
        if (span.kind === 'literal') {
          // 일반 텍스트: React JSX {}는 기본적으로 HTML escape 처리 (XSS 방지)
          return <span key={i}>{span.text}</span>;
        }

        if (span.kind === 'variable') {
          // 치환된 변수: chip.raised 스타일 (surface.raised 배경 + surface.strong 테두리)
          // tokens.json chip.raised: bg=surface.raised, border=1px surface.strong, text=text.secondary
          return (
            <span
              key={i}
              className="inline-flex items-center rounded-[var(--radius-xs)] border border-[var(--color-surface-strong)] bg-[var(--color-surface-raised)] px-1 py-0 font-mono text-[0.95em] text-[var(--color-text-secondary)]"
              title={span.variableName}
            >
              {span.text}
            </span>
          );
        }

        // token: 미치환 원본 토큰 — 희미한 이탤릭 스타일
        return (
          <span
            key={i}
            className="inline-flex items-center rounded-[var(--radius-xs)] bg-[var(--color-surface-strong)]/60 px-1 py-0 font-mono text-[0.95em] italic text-[var(--color-text-muted)] dark:bg-[var(--color-surface-raised)]/60 dark:text-[var(--color-text-muted)]"
            title={span.variableName}
          >
            {span.text}
          </span>
        );
      })}
    </pre>
  );
}
