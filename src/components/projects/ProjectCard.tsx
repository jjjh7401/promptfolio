// ProjectCard — 프로젝트 홈(S0) 그리드 카드
// Pencil 스펙 Component/ProjectCard (node 8PfUY) 픽셀 단위 구현
// 320w, radius 16, 썸네일 200h + pcBody padding 14, gap 8
import Image from 'next/image';
import Link from 'next/link';
import { History, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

type ProjectStatus = 'auto-saved' | 'completed' | 'draft';

export interface ProjectCardProps {
  id: string;   // 카드 고유 ID (Pass 2에서 링크 생성에 사용)
  name: string;
  thumbSrc?: string;
  status: ProjectStatus;
  updatedRelative: string;    // "2시간 전" 또는 "3일 전"
  sectionProgress: {
    current: number;
    total: number;
  };
  href: string;
}

// 상태 배지 설정 — Pencil 스펙 §3.4 Badge variants
const STATUS_CONFIG: Record<ProjectStatus, {
  label: string;
  bgColor: string;
  showDot?: boolean;
  showCheck?: boolean;
}> = {
  'auto-saved': {
    label: '자동 저장됨',
    bgColor: '#211922',
    showDot: true,
  },
  'completed': {
    label: '완료',
    bgColor: '#10B981',
    showCheck: true,
  },
  'draft': {
    label: '초안',
    bgColor: '#F59E0B',
  },
};

// @MX:ANCHOR: [AUTO] ProjectCard - S0 Projects 홈 그리드의 핵심 카드 컴포넌트
// @MX:REASON: S0 페이지에서 fan_in >= 2 예상
export function ProjectCard({
  id: _id,  // Pass 2에서 링크 생성에 사용 예정
  name,
  thumbSrc,
  status,
  updatedRelative,
  sectionProgress,
  href,
}: ProjectCardProps) {
  const statusConfig = STATUS_CONFIG[status];
  const progressPercent = Math.round((sectionProgress.current / sectionProgress.total) * 100);

  return (
    <Link href={href} className="block focus-visible:outline-none group">
      <article
        className={cn(
          'overflow-hidden bg-white dark:bg-[#18181B]',
          // Pencil 스펙: 320w, radius 16, border 1px #E5E5E0
          'border border-[#E5E5E0] dark:border-[#27272A]',
          'transition-shadow hover:shadow-sm',
        )}
        style={{ width: '320px', borderRadius: '16px' }}
      >
        {/* 썸네일 영역: 200h, padding 10, justify-end (배지 하단 우측) */}
        <div
          className="relative w-full bg-[#FBFBF9] dark:bg-[#27272A] overflow-hidden"
          style={{ height: '200px', padding: '10px' }}
        >
          {thumbSrc && (
            <Image
              src={thumbSrc}
              alt={name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="320px"
              style={{ zIndex: 0 }}
            />
          )}

          {/* 상태 배지: 하단 우측 고정, radius-full, 22h */}
          <div
            className="absolute bottom-[10px] right-[10px] flex items-center z-10"
            style={{
              borderRadius: '9999px',
              backgroundColor: statusConfig.bgColor,
              padding: '3px 8px',
              height: '22px',
              gap: '4px',
            }}
          >
            {/* 자동 저장됨: 흰 도트 6x6 */}
            {statusConfig.showDot && (
              <div
                className="rounded-full bg-white flex-shrink-0"
                style={{ width: '6px', height: '6px' }}
                aria-hidden="true"
              />
            )}
            {/* 완료: 체크 아이콘 */}
            {statusConfig.showCheck && (
              <Check style={{ width: '10px', height: '10px', color: 'white' }} aria-hidden="true" />
            )}
            <span
              className="text-white leading-none"
              style={{ fontSize: '10px', fontWeight: 600 }}
            >
              {statusConfig.label}
            </span>
          </div>
        </div>

        {/* pcBody: padding 14, gap 8, vertical */}
        <div className="flex flex-col" style={{ padding: '14px', gap: '8px' }}>
          {/* 프로젝트명: 15/600 #211922, 1줄 truncate */}
          <h3
            className="truncate text-[#211922] dark:text-white"
            style={{ fontSize: '15px', fontWeight: 600 }}
          >
            {name}
          </h3>

          {/* pcMeta: History 아이콘 + "시간 · N/M 섹션", 11/normal #767676 */}
          <div className="flex items-center" style={{ gap: '6px', fontSize: '11px', fontWeight: 400, color: '#767676' }}>
            <History style={{ width: '11px', height: '11px' }} aria-hidden="true" />
            <span>
              {updatedRelative} · {sectionProgress.current}/{sectionProgress.total} 섹션
            </span>
          </div>

          {/* pcBar: radius-full, bg #E5E5E0, h 4 */}
          <div
            className="w-full relative dark:bg-[#3F3F46]"
            style={{ borderRadius: '9999px', backgroundColor: '#E5E5E0', height: '4px' }}
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${sectionProgress.current}/${sectionProgress.total} 섹션 완료`}
          >
            {/* pcBarFill: radius-full, bg #211922 */}
            <div
              className="absolute left-0 top-0 h-full dark:bg-white"
              style={{
                borderRadius: '9999px',
                backgroundColor: '#211922',
                width: `${progressPercent}%`,
              }}
            />
          </div>
        </div>
      </article>
    </Link>
  );
}

// ── 새 프로젝트 빈 상태 카드 ────────────────────────────────
// Pencil 스펙 S0 row1 CR3tD: 빨간 2px border, 56x56 빨간 원, 텍스트

export interface ProjectCardCreateNewProps {
  /** 새 프로젝트 생성 후 이동할 경로. 기본값: /generator/new */
  href?: string;
}

export function ProjectCardCreateNew({ href = '/generator/new' }: ProjectCardCreateNewProps) {
  return (
    <Link
      href={href}
      className={cn(
        'flex flex-col items-center justify-center bg-white dark:bg-[#18181B]',
        // Pencil 스펙: 2px 빨간 보더
        'border-2 border-[#E60023]',
        'transition-shadow hover:shadow-sm cursor-pointer w-full',
      )}
      style={{ borderRadius: '16px', height: '300px', gap: '8px' }}
      aria-label="새 프로젝트 만들기"
    >
      {/* 56x56 빨간 원 — 플러스 아이콘 */}
      <div
        className="flex items-center justify-center rounded-full bg-[#E60023] flex-shrink-0"
        style={{ width: '56px', height: '56px' }}
        aria-hidden="true"
      >
        {/* + 아이콘: 흰색, 24px */}
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 5v14M5 12h14" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      {/* 새 프로젝트 → 텍스트: 15/700 #E60023 */}
      <span
        className="text-[#E60023] leading-none"
        style={{ fontSize: '15px', fontWeight: 700 }}
      >
        새 프로젝트 →
      </span>

      {/* 부제목: 12/normal #767676 */}
      <span
        className="text-[#767676] leading-none"
        style={{ fontSize: '12px', fontWeight: 400 }}
      >
        클릭하면 바로 작업 시작
      </span>
    </Link>
  );
}
