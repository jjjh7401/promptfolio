// 프롬프트 카드 컴포넌트 — Pencil 스펙 Component/PromptCard (node PfBC9) 구현
// 340w, radius 12, 이미지 280h, cardBody padding 14 16 16 16, gap 10
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { BadgeTrio } from './BadgeTrio';
import { StarOverlay } from '@/components/collection/StarOverlay';
import { cn } from '@/lib/utils';
import { formatRelativeDate } from '@/lib/utils/format-date';
import type { Prompt } from '@/types/prompt';

interface PromptCardProps {
  prompt: Prompt;
  locale?: 'ko' | 'en';  // 선택적 — 미제공 시 'ko' 기본값
  // 번역 레이블 — 서버 컴포넌트에서 getTranslations로 받아 전달
  labels: {
    featured: string;
    language: string;
    raycast: string;
  };
}

export function PromptCard({ prompt, locale = 'ko', labels }: PromptCardProps) {
  const firstImage = prompt.sourceMedia[0];

  // 저자 표시 — prompt.author?.name 없으면 @anon
  const authorHandle = prompt.author?.name ? `@${prompt.author.name}` : '@anon';

  // 날짜 포맷 — 로케일 기반
  const dateDisplay = prompt.createdAt ? formatRelativeDate(prompt.createdAt, locale) : '';

  // 카테고리 해시태그 — 최대 3개
  const allCats = [
    ...prompt.categories.useCases,
    ...prompt.categories.styles,
    ...prompt.categories.subjects,
  ].slice(0, 3);

  return (
    <Link href={`/p/${prompt.id}`} className="block focus-visible:outline-none">
      <article
        className={cn(
          'overflow-hidden bg-white dark:bg-[#18181B]',
          // Pencil 스펙: radius 12, border 1px #E4E4E7
          'border border-[#E4E4E7] dark:border-[#27272A]',
          'group transition-shadow hover:shadow-sm',
        )}
        style={{
          width: '100%',
          maxWidth: '340px',
          borderRadius: '12px',
        }}
      >
        {/* 이미지 영역: 280h, bg #FBFBF9 */}
        <div
          className="relative w-full overflow-hidden bg-[#FBFBF9] dark:bg-[#27272A]"
          style={{ height: '280px' }}
        >
          {firstImage ? (
            <Image
              src={firstImage}
              alt={prompt.description || 'Prompt example'}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            />
          ) : (
            // 이미지 없을 때 플레이스홀더
            <div className="w-full h-full bg-[#FBFBF9] dark:bg-[#27272A]" />
          )}
          {/* 별표 오버레이 — 최소 클라이언트 컴포넌트 */}
          <StarOverlay promptId={prompt.id} />
        </div>

        {/* cardBody: padding 14 16 16 16, gap 10, vertical */}
        <div
          className="flex flex-col"
          style={{ padding: '14px 16px 16px 16px', gap: '10px' }}
        >
          {/* 제목: 15/600 #18181B, line-height 1.4, 2줄 클램프 */}
          <h3
            className="line-clamp-2 text-[#18181B] dark:text-white"
            style={{ fontSize: '15px', fontWeight: 600, lineHeight: 1.4 }}
          >
            {prompt.title}
          </h3>

          {/* cardMeta: @author · date, 12/normal #71717A */}
          <div className="flex items-center" style={{ gap: '6px', fontSize: '12px', color: '#71717A', fontWeight: 400 }}>
            <span>{authorHandle}</span>
            <span aria-hidden="true">·</span>
            {dateDisplay && <time dateTime={prompt.createdAt}>{dateDisplay}</time>}
          </div>

          {/* badges: BadgeTrio */}
          <BadgeTrio
            prompt={prompt}
            featuredLabel={labels.featured}
            languageLabel={labels.language}
            raycastLabel={labels.raycast}
          />

          {/* cardCats: #{cat} 해시태그, 11/normal #52525B */}
          {allCats.length > 0 && (
            <div className="flex flex-wrap" style={{ gap: '4px' }}>
              {allCats.map((cat) => (
                <span
                  key={cat}
                  className="text-[#52525B] dark:text-[#A1A1AA]"
                  style={{ fontSize: '11px', fontWeight: 400 }}
                >
                  #{cat}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
