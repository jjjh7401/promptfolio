// 홈 페이지 — 레이아웃 스펙 §라우트 1 전체 구현
// Hero + How it Works + Featured 프롬프트 + CTA 섹션
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { loadPromptIndex } from '@/lib/prompts/load-index.server';
import { Hero } from '@/components/home/Hero';
import { HowItWorks } from '@/components/home/HowItWorks';
import { FeaturedPrompts } from '@/components/home/FeaturedPrompts';
import { HomeCtaSection } from '@/components/home/HomeCtaSection';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'home' });
  const tGallery = await getTranslations({ locale, namespace: 'gallery' });

  // 미리보기용 프롬프트 로드
  const { prompts } = await loadPromptIndex();
  const featured = prompts.filter((p) => p.featured).slice(0, 4);
  const preview = [...featured, ...prompts.filter((p) => !p.featured)].slice(0, 4);

  // How it Works 스텝 데이터 구성
  const steps = [
    {
      step: 1,
      title: t('howItWorks.step1Title'),
      description: t('howItWorks.step1Description'),
    },
    {
      step: 2,
      title: t('howItWorks.step2Title'),
      description: t('howItWorks.step2Description'),
    },
    {
      step: 3,
      title: t('howItWorks.step3Title'),
      description: t('howItWorks.step3Description'),
    },
    {
      step: 4,
      title: t('howItWorks.step4Title'),
      description: t('howItWorks.step4Description'),
    },
  ];

  // 배지 레이블
  const badgeLabels = {
    featured: tGallery('badge.featured'),
    language: locale === 'ko' ? tGallery('badge.language.ko') : tGallery('badge.language.en'),
    raycast: tGallery('badge.raycast'),
  };

  return (
    <main id="main-content" className="min-h-screen bg-[var(--color-background)]">
      {/* 섹션 1: Hero — split-left 레이아웃 */}
      <Hero
        headline={t('title')}
        subhead={t('subtitle')}
        ctaPrimary={t('cta')}
        ctaSecondary={t('ctaSecondary')}
        sampleGridCaption={t('sampleGridCaption')}
        previewPrompts={preview}
      />

      {/* 섹션 2: How it Works — 4단계 */}
      <HowItWorks
        sectionTitle={t('howItWorks.sectionTitle')}
        steps={steps}
      />

      {/* 섹션 3: Featured 프롬프트 */}
      {featured.length > 0 && (
        <FeaturedPrompts
          sectionTitle={t('featured.sectionTitle')}
          viewAllLabel={t('featured.viewAll')}
          prompts={featured}
          labels={badgeLabels}
        />
      )}

      {/* 섹션 4: CTA 섹션 */}
      <HomeCtaSection
        headline={t('ctaSection.headline')}
        description={t('ctaSection.description')}
        buttonLabel={t('ctaSection.button')}
      />
    </main>
  );
}
