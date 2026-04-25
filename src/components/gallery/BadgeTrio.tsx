// BadgeTrio — PromptCard 전용 배지 3종 세트
// Pencil 스펙 Component/PromptCard (node PfBC9) §badges 정확히 구현
// 배지별 독립 색상 — shadcn Badge 사용 금지 (색상 독립성 필요)
import { Languages, Star, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { hasRaycastArgs } from '@/lib/prompts/utils';
import type { Prompt } from '@/types/prompt';

interface BadgeTrioProps {
  prompt: Prompt;
  // 번역 레이블 — 서버 컴포넌트에서 전달
  featuredLabel: string;
  languageLabel: string;
  raycastLabel: string;
}

// 칩 공통 스타일: radius-full, h-22, padding 2 8, gap 3, text 11/500
const chipBase = 'inline-flex items-center rounded-full leading-none select-none';

export function BadgeTrio({ prompt, featuredLabel, languageLabel, raycastLabel }: BadgeTrioProps) {
  const showFeatured = prompt.featured;
  const showRaycast = hasRaycastArgs(prompt.content);

  return (
    <div className="flex flex-wrap" style={{ gap: '6px' }}>
      {/* Language 배지: bg #EFF6FF, text #3B82F6 */}
      <span
        className={cn(chipBase, 'bg-[#EFF6FF] text-[#3B82F6] dark:bg-[#1e3a5f] dark:text-[#93c5fd]')}
        style={{ height: '22px', padding: '2px 8px', gap: '3px', fontSize: '11px', fontWeight: 500 }}
      >
        <Languages style={{ width: '11px', height: '11px' }} aria-hidden="true" />
        {languageLabel}
      </span>

      {/* Featured 배지: bg #FEF3C7, text #F59E0B — prompt.featured 때만 노출 */}
      {showFeatured && (
        <span
          className={cn(chipBase, 'bg-[#FEF3C7] text-[#F59E0B] dark:bg-[#451a03] dark:text-[#fcd34d]')}
          style={{ height: '22px', padding: '2px 8px', gap: '3px', fontSize: '11px', fontWeight: 500 }}
          aria-label="추천 프롬프트"
        >
          <Star style={{ width: '11px', height: '11px' }} className="fill-current" aria-hidden="true" />
          {featuredLabel}
        </span>
      )}

      {/* Raycast Friendly 배지: bg #EEF2FF, text #6366F1 — {argument} 문법 있을 때만 */}
      {showRaycast && (
        <span
          className={cn(chipBase, 'bg-[#EEF2FF] text-[#6366F1] dark:bg-[#1e1b4b] dark:text-[#a5b4fc]')}
          style={{ height: '22px', padding: '2px 8px', gap: '3px', fontSize: '11px', fontWeight: 500 }}
        >
          <SlidersHorizontal style={{ width: '11px', height: '11px' }} aria-hidden="true" />
          {raycastLabel}
        </span>
      )}
    </div>
  );
}
