'use client';
// TemplatesGrid — 내 템플릿을 localStorage에서 읽어 렌더링하는 클라이언트 컴포넌트

import { useTranslations } from 'next-intl';
import { Bookmark } from 'lucide-react';
import { useStoreList } from '@/hooks/use-store';
import { templatesStore } from '@/lib/store/templates';
import { TemplateCard } from './TemplateCard';

// @MX:ANCHOR: [AUTO] TemplatesGrid — 내 템플릿 목록 클라이언트 렌더러
// @MX:REASON: TemplatesPage에서 직접 렌더링, templatesStore + TemplateCard 연결 허브
export function TemplatesGrid() {
  const t = useTranslations('templates');
  const { items: myTemplates, isReady } = useStoreList(templatesStore);

  return (
    <>
      {/* 내 템플릿 섹션 헤더 */}
      <div
        className="flex items-center"
        style={{ padding: '16px 40px 8px 40px', gap: '8px' }}
      >
        <Bookmark
          style={{ width: '14px', height: '14px', color: '#211922' }}
          aria-hidden="true"
        />
        <h2 className="text-[#211922] font-bold" style={{ fontSize: '18px' }}>
          {t('sections.mine')}
        </h2>
        {isReady && myTemplates.length > 0 && (
          <span className="text-[#767676]" style={{ fontSize: '13px', fontWeight: 400 }}>
            {t('sections.mineCount', { count: myTemplates.length })}
          </span>
        )}
      </div>

      {/* 내 템플릿 그리드 or 빈 상태 */}
      <div style={{ padding: '0 40px 48px 40px' }}>
        {isReady && myTemplates.length === 0 ? (
          <p
            style={{
              fontSize: '13px',
              color: '#767676',
              paddingTop: '8px',
              paddingBottom: '16px',
            }}
          >
            {t('empty.mine')}
          </p>
        ) : (
          <div
            className="grid"
            style={{
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
            }}
          >
            {myTemplates.map((template) => (
              <TemplateCard
                key={template.id}
                template={{
                  id: template.id,
                  title: template.title,
                  ownership: 'mine',
                  usageCount: template.usageCount,
                  tags: template.tags,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

/** 내 템플릿 카운트 서브타이틀 */
export function TemplatesCountSubtitle() {
  const t = useTranslations('templates');
  const { items: myTemplates, isReady } = useStoreList(templatesStore);

  if (!isReady) {
    return (
      <p className="text-[#767676]" style={{ fontSize: '13px', fontWeight: 400 }}>
        {t('subtitle.zero')}
      </p>
    );
  }

  if (myTemplates.length === 0) {
    return (
      <p className="text-[#767676]" style={{ fontSize: '13px', fontWeight: 400 }}>
        {t('subtitle.zero')}
      </p>
    );
  }

  return (
    <p className="text-[#767676]" style={{ fontSize: '13px', fontWeight: 400 }}>
      {t('subtitle.count', { count: myTemplates.length })}
    </p>
  );
}
