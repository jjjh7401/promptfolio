// CreationCard — 라이브러리 피드(S3), 포트폴리오(S4)용 카드
// Pencil 스펙 Component/CreationCard (node UKdry) 픽셀 단위 구현
// 320w, radius 16, 이미지 320h, ccBody padding 14, gap 10
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CreationCardProps {
  id: string;       // 카드 고유 ID (Pass 2에서 링크 생성에 사용)
  imageSrc?: string;  // 샘플 이미지 제거됨 — 없으면 중성 회색 플레이스홀더 렌더
  title: string;
  authorHandle: string;   // @jimin
  authorColor?: string;   // 아바타 도트 색상 (기본: #6366F1)
  likes: number;
  prompt: string;         // 프롬프트 미리보기 (JetBrains Mono)
  tags: string[];         // ['시네마틱', '도시풍경']
  remixHref: string;      // 이걸로 시작 버튼 URL
}

// @MX:ANCHOR: [AUTO] CreationCard - 라이브러리 피드와 포트폴리오 그리드에서 사용되는 핵심 카드
// @MX:REASON: S3 Library Feed, S4 Portfolio 두 페이지에서 fan_in >= 2 예상
export function CreationCard({
  id: _id,  // Pass 2에서 링크 생성에 사용 예정
  imageSrc,
  title,
  authorHandle,
  authorColor = '#6366F1',
  likes,
  prompt,
  tags,
  remixHref,
}: CreationCardProps) {
  return (
    // 카드 전체 클릭 가능 — remix 버튼과 동일한 href
    <Link
      href={remixHref}
      className="block focus-visible:outline-none group"
      aria-label={`${title} — 이걸로 시작`}
    >
      <article
        className={cn(
          'overflow-hidden bg-white dark:bg-[#18181B]',
          // Pencil 스펙: 320w, radius 16, border 1px #E5E5E0
          'border border-[#E5E5E0] dark:border-[#27272A]',
          'transition-shadow hover:shadow-sm',
        )}
        style={{ width: '320px', borderRadius: '16px' }}
      >
        {/* 이미지 영역: 320h, bg #FBFBF9 */}
        <div
          className="relative w-full overflow-hidden bg-[#FBFBF9] dark:bg-[#27272A]"
          style={{ height: '320px' }}
        >
          {imageSrc && (
            <Image
              src={imageSrc}
              alt={title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="320px"
            />
          )}
        </div>

        {/* ccBody: padding 14, gap 10, vertical */}
        <div className="flex flex-col" style={{ padding: '14px', gap: '10px' }}>
          {/* ccAuthor: 공간 배분 (space-between) */}
          <div className="flex items-center justify-between w-full">
            {/* 좌측: 컬러 도트 + @handle, 13/500 #18181B */}
            <div className="flex items-center" style={{ gap: '6px' }}>
              {/* 아바타 도트: 6x6 */}
              <div
                className="rounded-full flex-shrink-0"
                style={{ width: '6px', height: '6px', backgroundColor: authorColor }}
                aria-hidden="true"
              />
              <span
                className="text-[#18181B] dark:text-white leading-none"
                style={{ fontSize: '13px', fontWeight: 500 }}
              >
                {authorHandle}
              </span>
            </div>
            {/* 우측: 하트 + 좋아요 수, 12/500 #71717A */}
            <div className="flex items-center" style={{ gap: '3px', fontSize: '12px', fontWeight: 500, color: '#71717A' }}>
              <Heart style={{ width: '12px', height: '12px' }} aria-hidden="true" />
              <span>{likes.toLocaleString()}</span>
            </div>
          </div>

          {/* 제목: 14/600 #18181B, line-height 1.35, 2줄 클램프 */}
          <h3
            className="line-clamp-2 text-[#18181B] dark:text-white"
            style={{ fontSize: '14px', fontWeight: 600, lineHeight: 1.35 }}
          >
            {title}
          </h3>

          {/* ccPrompt: radius 6, bg #FAFAFA, padding 6 8 */}
          <div
            className="dark:bg-[#27272A]"
            style={{ borderRadius: '6px', backgroundColor: '#FAFAFA', padding: '6px 8px' }}
          >
            {/* 프롬프트 텍스트: JetBrains Mono 10/normal #52525B, 2줄 클램프 */}
            <p
              className="line-clamp-2 text-[#52525B] dark:text-[#A1A1AA]"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                fontWeight: 400,
                lineHeight: 1.5,
              }}
            >
              {prompt}
            </p>
          </div>

          {/* ccFoot: space-between */}
          <div className="flex items-center justify-between w-full">
            {/* 태그: #tag, 11/normal #71717A */}
            <div className="flex items-center" style={{ gap: '4px', fontSize: '11px', fontWeight: 400, color: '#71717A' }}>
              {tags.slice(0, 2).map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </div>

            {/* remix 버튼: radius-full, bg #211922, h 26, padding 4 10 */}
            <span
              className="flex-shrink-0 text-white leading-none"
              style={{
                borderRadius: '9999px',
                backgroundColor: '#211922',
                padding: '4px 10px',
                height: '26px',
                fontSize: '11px',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
              }}
              onClick={(e) => e.stopPropagation()}
              aria-hidden="true"
            >
              이걸로 시작 →
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
