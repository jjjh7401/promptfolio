// TemplateCard — 템플릿 페이지(S6) 그리드 카드
// Pencil 스펙 S6 (node 1bZl0) — 8PfUY 컴포넌트 구조 기반
// 360w(fill), radius 16, border 1px #E5E5E0, 썸네일 200h, body padding 14
import Image from 'next/image';
import { History, Star, Bookmark } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MockTemplate } from '@/lib/mock-data/templates';

export interface TemplateCardProps {
  template: MockTemplate;
  // 선택 핸들러 (Pass 2에서 실제 라우팅으로 교체)
  onClick?: () => void;
}

// @MX:ANCHOR: [AUTO] TemplateCard - S6 Templates 페이지 핵심 카드 컴포넌트
// @MX:REASON: TemplatesPage의 공식/내 것 두 섹션 모두에서 사용, fan_in >= 2
export function TemplateCard({ template, onClick }: TemplateCardProps) {
  const { title, thumbSrc, ownership, usageCount, tags } = template;

  // 오너십 배지 설정 — Pencil S6 스펙 기준
  const badgeConfig = ownership === 'official'
    ? { label: '공식', bg: '#F59E0B', icon: <Star style={{ width: '10px', height: '10px', color: 'white' }} aria-hidden="true" /> }
    : { label: '내 것', bg: '#211922', icon: <Bookmark style={{ width: '10px', height: '10px', color: 'white' }} aria-hidden="true" /> };

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col overflow-hidden bg-white dark:bg-[#18181B] text-left w-full',
        'border border-[#E5E5E0] dark:border-[#27272A]',
        'transition-shadow hover:shadow-sm cursor-pointer',
      )}
      style={{ borderRadius: '16px' }}
      aria-label={`${title} 템플릿 사용하기`}
    >
      {/* 썸네일 영역: 200h, padding 10, 배지 우상단 */}
      <div
        className="relative w-full bg-[#FBFBF9] dark:bg-[#27272A] overflow-hidden flex-shrink-0"
        style={{ height: '200px', padding: '10px' }}
      >
        {thumbSrc && (
          <Image
            src={thumbSrc}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 1440px) 33vw, 480px"
            style={{ zIndex: 0 }}
          />
        )}
        {/* 오너십 배지: 우상단, radius-full, 22h */}
        <div
          className="absolute top-[10px] right-[10px] flex items-center z-10"
          style={{
            borderRadius: '9999px',
            backgroundColor: badgeConfig.bg,
            padding: '3px 8px',
            height: '22px',
            gap: '4px',
          }}
        >
          {badgeConfig.icon}
          <span
            className="text-white leading-none"
            style={{ fontSize: '10px', fontWeight: 600 }}
          >
            {badgeConfig.label}
          </span>
        </div>
      </div>

      {/* 카드 바디: padding 14, gap 8, vertical */}
      <div className="flex flex-col" style={{ padding: '14px', gap: '8px' }}>
        {/* 제목: 15/600 #211922 */}
        <h3
          className="truncate text-[#211922] dark:text-white"
          style={{ fontSize: '15px', fontWeight: 600 }}
        >
          {title}
        </h3>

        {/* 메타: History 아이콘 + 사용 횟수 · 태그, 11/normal #767676 */}
        <div
          className="flex items-center"
          style={{ gap: '6px', fontSize: '11px', fontWeight: 400, color: '#767676' }}
        >
          <History style={{ width: '11px', height: '11px', flexShrink: 0 }} aria-hidden="true" />
          <span className="truncate">
            {usageCount}회 사용 · {tags.join('·')}
          </span>
        </div>

        {/* 언더라인 바: h 4, bg #E5E5E0 (장식용) */}
        <div
          className="w-full"
          style={{ borderRadius: '9999px', backgroundColor: '#E5E5E0', height: '4px' }}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
