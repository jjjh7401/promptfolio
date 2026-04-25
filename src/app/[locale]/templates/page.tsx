// S6 Templates 페이지 — 공식(빈 상태) + 내 템플릿(localStorage)
// 서버 컴포넌트 쉘 + 클라이언트 TemplatesGrid
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BookmarkPlus, Star } from 'lucide-react';
import { routing } from '@/i18n/routing';
import { TemplatesGrid, TemplatesCountSubtitle } from '@/components/templates/TemplatesGrid';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'templates' });
  return {
    title: `${t('title')} — Promptfolio`,
    description: t('subtitle.zero'),
  };
}

export default async function TemplatesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('templates');

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* 타이틀 블록 */}
      <div
        className="flex items-end justify-between"
        style={{ padding: '32px 40px 16px 40px' }}
      >
        <div className="flex flex-col" style={{ gap: '4px' }}>
          <h1
            className="text-[#211922] font-bold"
            style={{ fontSize: '36px', lineHeight: 1.2 }}
          >
            {t('title')}
          </h1>
          <TemplatesCountSubtitle />
        </div>

        <button
          className="flex items-center bg-[#211922] text-white"
          style={{
            borderRadius: '50px',
            padding: '10px 20px',
            height: '44px',
            gap: '6px',
          }}
          aria-label={t('saveAsTemplate')}
          disabled
        >
          <BookmarkPlus style={{ width: '14px', height: '14px', color: 'white' }} aria-hidden="true" />
          <span style={{ fontSize: '13px', fontWeight: 700 }}>
            {t('saveAsTemplate')}
          </span>
        </button>
      </div>

      {/* 공식 템플릿 섹션 — 빈 상태 */}
      <div
        className="flex items-center"
        style={{ padding: '16px 40px 8px 40px', gap: '8px' }}
      >
        <Star style={{ width: '14px', height: '14px', color: '#F59E0B' }} aria-hidden="true" />
        <h2 className="text-[#211922] font-bold" style={{ fontSize: '18px' }}>
          {t('sections.official')}
        </h2>
        <span className="text-[#767676]" style={{ fontSize: '13px', fontWeight: 400 }}>
          {t('sections.officialHint')}
        </span>
      </div>

      <div style={{ padding: '0 40px 24px 40px' }}>
        <p style={{ fontSize: '13px', color: '#767676', paddingTop: '8px' }}>
          {t('empty.official')}
        </p>
      </div>

      {/* 내 템플릿 섹션 — 클라이언트 컴포넌트 */}
      <TemplatesGrid />
    </main>
  );
}
