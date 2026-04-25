// 메이슨리 그리드 — CSS column-count 방식 채택
// JS 기반 라이브러리(masonic 등) 대신 순수 CSS column-count 사용:
// 1) LCP 예산 절약 — JS 측정 없이 즉시 렌더링
// 2) break-inside-avoid 로 카드 분할 방지
// 3) prefers-reduced-motion 전역 규칙이 transition 자동 처리 (globals.css)
// 4) next/image aspect-ratio 보존으로 레이아웃 시프트 없음 (AC-GALLERY-02)
import { PromptCard } from './PromptCard';
import type { Prompt } from '@/types/prompt';

interface MasonryGridProps {
  prompts: Prompt[];
  labels: {
    featured: string;
    // lang은 호출자(GalleryView)에서 prompt.language를 직접 전달받아 번역된 레이블을 반환
    language: (lang: string) => string;
    raycast: string;
  };
}

export function MasonryGrid({ prompts, labels }: MasonryGridProps) {
  if (prompts.length === 0) return null;

  return (
    <div
      className="columns-1 gap-4 sm:columns-2 md:columns-3 lg:columns-4 [column-fill:_balance]"
      aria-label="프롬프트 갤러리"
    >
      {prompts.map((prompt) => (
        // break-inside-avoid: 카드가 컬럼 경계에서 잘리지 않도록 방지
        <div key={prompt.id} className="mb-4 break-inside-avoid">
          <PromptCard
            prompt={prompt}
            labels={{
              featured: labels.featured,
              language: labels.language(prompt.language),
              raycast: labels.raycast,
            }}
          />
        </div>
      ))}
    </div>
  );
}
