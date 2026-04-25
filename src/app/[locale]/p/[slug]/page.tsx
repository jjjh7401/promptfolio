// 프롬프트 상세 페이지 — M4 완성본
// SSG: generateStaticParams로 모든 프롬프트 × 로케일 정적 생성 (NFR-SEO-01)
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { loadPromptIndex } from '@/lib/prompts/load-index.server';
import { routing } from '@/i18n/routing';
import { DetailView } from '@/components/editor/DetailView';

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

/** SSG: 모든 프롬프트 ID × 지원 로케일 조합 반환 */
export async function generateStaticParams() {
  const { prompts } = await loadPromptIndex();
  return routing.locales.flatMap((locale) =>
    prompts.map((p) => ({ locale, slug: p.id })),
  );
}

/** OG 메타데이터 생성 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: _locale, slug } = await params;
  const { prompts } = await loadPromptIndex();
  const prompt = prompts.find((p) => p.id === slug);

  if (!prompt) return {};

  return {
    title: prompt.title,
    description: prompt.description,
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `/${l}/p/${slug}`]),
      ),
    },
    openGraph: {
      title: prompt.title,
      description: prompt.description,
      images: prompt.sourceMedia[0] ? [{ url: prompt.sourceMedia[0] }] : [],
    },
  };
}

export default async function PromptDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const { prompts } = await loadPromptIndex();
  const prompt = prompts.find((p) => p.id === slug);

  // 슬러그에 해당하는 프롬프트가 없으면 404
  if (!prompt) {
    notFound();
  }

  // 배지 레이블 번역 (서버에서 처리)
  const tGallery = await getTranslations({ locale, namespace: 'gallery' });
  const labels = {
    featured: tGallery('badge.featured'),
    language: tGallery(`badge.language.${prompt.language}`),
    raycast: tGallery('badge.raycast'),
  };

  return <DetailView prompt={prompt} labels={labels} />;
}
