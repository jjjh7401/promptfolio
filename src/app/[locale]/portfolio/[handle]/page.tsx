// S4 Portfolio 페이지 — 프로필 정적 + 크리에이션 그리드 동적
// 서버 컴포넌트 쉘 + 클라이언트 PortfolioGrid
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { findPortfolioByHandle, MOCK_PORTFOLIOS } from '@/lib/mock-data/portfolio';
import { PortfolioProfile } from '@/components/portfolio/PortfolioProfile';
import { PortfolioGrid, PortfolioCreationCount } from '@/components/portfolio/PortfolioGrid';

export function generateStaticParams() {
  const handles = MOCK_PORTFOLIOS.map((p) => p.handle);
  return routing.locales.flatMap((locale) =>
    handles.map((handle) => ({ locale, handle }))
  );
}

type Props = {
  params: Promise<{ locale: string; handle: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, handle } = await params;
  const portfolio = findPortfolioByHandle(handle);
  if (!portfolio) return {};
  const name = locale === 'ko' ? portfolio.displayName.ko : portfolio.displayName.en;
  return {
    title: `@${portfolio.handle} (${name}) — Promptfolio`,
  };
}

export default async function PortfolioHandlePage({ params }: Props) {
  const { locale, handle } = await params;
  setRequestLocale(locale);

  // 핸들로 포트폴리오 조회 — 없으면 404
  const portfolio = findPortfolioByHandle(handle);
  if (!portfolio) notFound();

  const t = await getTranslations('portfolio');

  // 통계 포맷: Intl.NumberFormat
  const nf = new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'en-US');
  const statsFormatted = {
    creations: nf.format(portfolio.stats.creations),
    followers: nf.format(portfolio.stats.followers),
    likes: nf.format(portfolio.stats.likes),
  };

  return (
    <main className="min-h-screen bg-white font-sans">
      {/* 배너 스트립 */}
      <div
        className="w-full"
        style={{ height: '200px', backgroundColor: '#E5E5E0' }}
        aria-hidden="true"
      />

      {/* 프로필 카드 */}
      <PortfolioProfile
        handle={portfolio.handle}
        displayName={locale === 'ko' ? portfolio.displayName.ko : portfolio.displayName.en}
        role={locale === 'ko' ? portfolio.role.ko : portfolio.role.en}
        bio={locale === 'ko' ? portfolio.bio.ko : portfolio.bio.en}
        stats={statsFormatted}
        avatarColor={portfolio.avatarColor}
        followLabel={t('follow')}
        unfollowLabel={t('unfollow')}
        statsLabels={{
          creations: t('stats.creations'),
          followers: t('stats.followers'),
          likes: t('stats.likes'),
        }}
      />

      {/* 탭 바 */}
      <div
        className="flex items-center border-b border-[#E5E5E0]"
        style={{ padding: '0 40px', gap: '4px' }}
      >
        {/* 전체 탭 (active) */}
        <div
          className="flex items-center"
          style={{
            height: '44px',
            padding: '12px 16px',
            borderBottom: '3px solid #211922',
            gap: '6px',
          }}
        >
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#211922' }}>
            {t('tabs.all')}
          </span>
          {/* 실제 크리에이션 카운트 — 클라이언트에서 계산 */}
          <PortfolioCreationCount handle={handle} />
        </div>
        {/* 비활성 탭들 */}
        {(['starred', 'remixes', 'saved'] as const).map((tabKey) => (
          <div
            key={tabKey}
            className="flex items-center"
            style={{
              height: '44px',
              padding: '12px 16px',
              gap: '6px',
            }}
          >
            <span style={{ fontSize: '14px', fontWeight: 500, color: '#767676' }}>
              {t(`tabs.${tabKey}`)}
            </span>
          </div>
        ))}
      </div>

      {/* 크리에이션 그리드 — 클라이언트 컴포넌트 */}
      <div style={{ padding: '24px 40px 64px 40px' }}>
        <PortfolioGrid handle={handle} locale={locale} />
      </div>
    </main>
  );
}
