// S3 Library Feed 페이지 — creationsStore 기반
// 클라이언트 컴포넌트 (탭 상태 + localStorage 구독)
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { LibraryGrid } from '@/components/library/LibraryGrid';

type TabKey = 'popular' | 'recent' | 'following' | 'feed';

const TABS: { key: TabKey; labelKey: string }[] = [
  { key: 'popular', labelKey: 'tabs.popular' },
  { key: 'recent', labelKey: 'tabs.recent' },
  { key: 'following', labelKey: 'tabs.following' },
  { key: 'feed', labelKey: 'tabs.feed' },
];

// @MX:ANCHOR: [AUTO] LibraryPage - S3 Library Feed 페이지 진입점
// @MX:REASON: LibraryGrid와 탭 상태를 조합하는 핵심 페이지 컴포넌트
export default function LibraryPage() {
  const t = useTranslations('library');
  const params = useParams();
  const locale = (params.locale as string) || 'ko';
  const [activeTab, setActiveTab] = useState<TabKey>('popular');

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* 타이틀 + 탭 바 */}
      <div
        className="flex flex-col"
        style={{ padding: '32px 40px 20px 40px', gap: '16px' }}
      >
        <div className="flex items-center justify-between w-full">
          <h1
            className="text-[#211922] font-bold"
            style={{ fontSize: '36px', lineHeight: 1.2 }}
          >
            {t('title')}
          </h1>

          {/* 만들기 버튼 */}
          <Link
            href={`/${locale}/capture`}
            className="flex items-center bg-[#E60023] text-white no-underline"
            style={{
              borderRadius: '50px',
              padding: '10px 16px',
              height: '44px',
              gap: '6px',
              textDecoration: 'none',
            }}
          >
            <Plus style={{ width: '14px', height: '14px', color: 'white' }} aria-hidden="true" />
            <span style={{ fontSize: '14px', fontWeight: 700 }}>
              {t('create')}
            </span>
          </Link>
        </div>

        {/* 탭 행 */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="flex items-center"
                  style={{
                    height: '38px',
                    padding: '8px 16px',
                    borderBottom: isActive ? '3px solid #211922' : '3px solid transparent',
                    fontSize: '14px',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? '#211922' : '#767676',
                    background: 'none',
                    cursor: 'pointer',
                    transition: 'color 0.15s',
                  }}
                >
                  {t(tab.labelKey as Parameters<typeof t>[0])}
                </button>
              );
            })}
          </div>

          <button
            className="flex items-center bg-[#FBFBF9]"
            style={{
              borderRadius: '9999px',
              padding: '6px 12px',
              height: '32px',
              gap: '6px',
            }}
            aria-label={t('filter.count')}
            disabled
          >
            <SlidersHorizontal style={{ width: '14px', height: '14px', color: '#211922' }} aria-hidden="true" />
            <span style={{ fontSize: '12px', fontWeight: 500, color: '#211922' }}>
              {t('filter.count')}
            </span>
          </button>
        </div>
      </div>

      {/* 피드 그리드 — 클라이언트 컴포넌트 */}
      <div style={{ padding: '16px 40px 64px 40px' }}>
        <LibraryGrid locale={locale} />
      </div>
    </main>
  );
}
