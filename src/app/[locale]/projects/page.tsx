// S0 Projects 페이지 — localStorage 기반 영속 프로젝트 목록
// 서버 컴포넌트 쉘 + 클라이언트 ProjectsGrid
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Search, ChevronDown } from 'lucide-react';
import { routing } from '@/i18n/routing';
import { ProjectsGrid, ProjectsCountSubtitle } from '@/components/projects/ProjectsGrid';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'projects' });
  return {
    title: `${t('title')} — Promptfolio`,
    description: t('subtitle.zero'),
  };
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('projects');

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* 타이틀 블록 */}
      <div style={{ padding: '32px 40px 16px 40px' }}>
        <h1
          className="text-[#211922] font-bold"
          style={{ fontSize: '36px', lineHeight: 1.2, marginBottom: '4px' }}
        >
          {t('title')}
        </h1>
        {/* 동적 서브타이틀 — 클라이언트에서 카운트 반영 */}
        <ProjectsCountSubtitle />
      </div>

      {/* 필터 행 */}
      <div
        className="flex items-center justify-between"
        style={{ padding: '0 40px 20px 40px' }}
      >
        <div
          className="flex items-center"
          style={{
            width: '320px',
            height: '40px',
            borderRadius: '9999px',
            backgroundColor: '#FBFBF9',
            padding: '8px 14px',
            gap: '8px',
          }}
        >
          <Search style={{ width: '14px', height: '14px', color: '#767676', flexShrink: 0 }} aria-hidden="true" />
          <span style={{ fontSize: '13px', fontWeight: 400, color: '#767676' }}>
            {t('search.placeholder')}
          </span>
        </div>

        <button
          className="flex items-center bg-white border border-[#E5E5E0]"
          style={{
            borderRadius: '9999px',
            padding: '8px 12px',
            height: '36px',
            gap: '6px',
          }}
          aria-label={t('sort.recent')}
          disabled
        >
          <span style={{ fontSize: '12px', fontWeight: 500, color: '#211922' }}>
            {t('sort.recent')}
          </span>
          <ChevronDown style={{ width: '14px', height: '14px', color: '#767676' }} aria-hidden="true" />
        </button>
      </div>

      {/* 프로젝트 그리드 — 클라이언트 컴포넌트 */}
      <div style={{ padding: '0 40px 48px 40px' }}>
        <ProjectsGrid locale={locale} />
      </div>
    </main>
  );
}
