'use client';
// LibraryGrid — creationsStore에서 읽어 렌더링하는 클라이언트 컴포넌트
// 빈 상태: "만들기 시작하기" CTA 표시

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';
import { useStoreList } from '@/hooks/use-store';
import { creationsStore } from '@/lib/store/creations';
import { CreationCard } from '@/components/creations/CreationCard';

interface LibraryGridProps {
  locale: string;
}

// @MX:ANCHOR: [AUTO] LibraryGrid — 크리에이션 목록 클라이언트 렌더러
// @MX:REASON: LibraryPage에서 직접 렌더링, creationsStore + CreationCard 연결 허브
export function LibraryGrid({ locale }: LibraryGridProps) {
  const t = useTranslations('library');
  const { items: creations, isReady } = useStoreList(creationsStore);

  // 하이드레이션 전
  if (!isReady) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '200px',
          color: '#767676',
          fontSize: '13px',
        }}
      >
        {/* 로딩 중 빈 상태 (스켈레톤 대신 최소 표시) */}
      </div>
    );
  }

  // 빈 상태
  if (creations.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          padding: '80px 40px',
        }}
      >
        <p
          style={{ fontSize: '20px', fontWeight: 700, color: '#211922', margin: 0 }}
        >
          {t('empty.title')}
        </p>
        <p
          style={{ fontSize: '14px', color: '#767676', margin: 0, textAlign: 'center', maxWidth: '400px' }}
        >
          {t('empty.description')}
        </p>
        <Link
          href={`/${locale}/generator/new`}
          className="flex items-center bg-[#E60023] text-white no-underline"
          style={{
            borderRadius: '50px',
            padding: '12px 20px',
            gap: '6px',
            textDecoration: 'none',
            fontSize: '14px',
            fontWeight: 700,
          }}
        >
          <Plus style={{ width: '14px', height: '14px', color: 'white' }} aria-hidden="true" />
          {t('empty.cta')}
        </Link>
      </div>
    );
  }

  return (
    <div
      className="grid"
      style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}
    >
      {creations.map((creation) => (
        <CreationCard
          key={creation.id}
          id={creation.id}
          imageSrc={creation.imageDataUrl}
          title={creation.title}
          authorHandle={creation.authorHandle}
          authorColor={creation.authorColor}
          likes={creation.likes}
          prompt={creation.prompt}
          tags={creation.tags}
          remixHref={`/${locale}/capture?ref=${creation.id}`}
        />
      ))}
    </div>
  );
}
