'use client';
// PortfolioGrid — creationsStore에서 핸들별로 필터링하여 렌더링하는 클라이언트 컴포넌트

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useStoreList } from '@/hooks/use-store';
import { creationsStore } from '@/lib/store/creations';
import { CreationCard } from '@/components/creations/CreationCard';

interface PortfolioGridProps {
  handle: string;
  locale: string;
}

// @MX:ANCHOR: [AUTO] PortfolioGrid — 포트폴리오 크리에이션 클라이언트 렌더러
// @MX:REASON: PortfolioHandlePage에서 직접 렌더링, creationsStore 핸들 필터링
export function PortfolioGrid({ handle, locale }: PortfolioGridProps) {
  const t = useTranslations('portfolio');
  const { items: allCreations, isReady } = useStoreList(creationsStore);

  // 해당 핸들의 크리에이션만 필터링
  // '@me'로 저장된 항목은 모든 핸들에 표시 (현재 사용자가 만든 것으로 간주)
  const creations = isReady
    ? allCreations.filter(
        (c) => c.authorHandle === `@${handle}` || c.authorHandle === '@me',
      )
    : [];

  if (!isReady) {
    return null;
  }

  if (creations.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          padding: '64px 40px',
        }}
      >
        <p style={{ fontSize: '18px', fontWeight: 700, color: '#211922', margin: 0 }}>
          {t('empty.title')}
        </p>
        <p style={{ fontSize: '13px', color: '#767676', margin: 0, textAlign: 'center' }}>
          {t('empty.description')}
        </p>
        <Link
          href={`/${locale}/generator/new`}
          style={{
            marginTop: '8px',
            fontSize: '13px',
            color: '#E60023',
            textDecoration: 'underline',
          }}
        >
          {t('empty.cta')}
        </Link>
      </div>
    );
  }

  // 3열 분할 그리드
  const col1 = creations.filter((_, i) => i % 3 === 0);
  const col2 = creations.filter((_, i) => i % 3 === 1);
  const col3 = creations.filter((_, i) => i % 3 === 2);

  return (
    <div
      className="grid"
      style={{ gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}
    >
      <div className="flex flex-col" style={{ gap: '16px' }}>
        {col1.map((c) => (
          <CreationCard
            key={c.id}
            id={c.id}
            imageSrc={c.imageDataUrl}
            title={c.title}
            authorHandle={c.authorHandle}
            authorColor={c.authorColor}
            likes={c.likes}
            prompt={c.prompt}
            tags={c.tags}
            remixHref={`/${locale}/capture?ref=${c.id}`}
          />
        ))}
      </div>
      <div className="flex flex-col" style={{ gap: '16px' }}>
        {col2.map((c) => (
          <CreationCard
            key={c.id}
            id={c.id}
            imageSrc={c.imageDataUrl}
            title={c.title}
            authorHandle={c.authorHandle}
            authorColor={c.authorColor}
            likes={c.likes}
            prompt={c.prompt}
            tags={c.tags}
            remixHref={`/${locale}/capture?ref=${c.id}`}
          />
        ))}
      </div>
      <div className="flex flex-col" style={{ gap: '16px' }}>
        {col3.map((c) => (
          <CreationCard
            key={c.id}
            id={c.id}
            imageSrc={c.imageDataUrl}
            title={c.title}
            authorHandle={c.authorHandle}
            authorColor={c.authorColor}
            likes={c.likes}
            prompt={c.prompt}
            tags={c.tags}
            remixHref={`/${locale}/capture?ref=${c.id}`}
          />
        ))}
      </div>
    </div>
  );
}

/** 실제 크리에이션 수를 표시하는 탭 카운트 */
export function PortfolioCreationCount({ handle }: { handle: string }) {
  const { items: allCreations, isReady } = useStoreList(creationsStore);
  if (!isReady) return null;
  const count = allCreations.filter(
    (c) => c.authorHandle === `@${handle}` || c.authorHandle === '@me',
  ).length;
  return <span style={{ fontSize: '12px', fontWeight: 500, color: '#767676' }}>{count}</span>;
}
