// Generator 프로젝트 상세 페이지 — S1 Generator v2
// 서버 컴포넌트: Dynamic (localStorage는 클라이언트에서 로드)
// projectId='new' → 빈 폼, 기타 → 마운트 후 projectsStore에서 로드

import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { DSL_SECTIONS } from '@/lib/mock-data/dsl';
import { GeneratorView } from '@/components/generator/GeneratorView';

type Props = {
  params: Promise<{ locale: string; projectId: string }>;
};

// SSG 불필요 — localStorage는 서버에서 알 수 없으므로 Dynamic 렌더링
// generateStaticParams 제거 (MOCK_PROJECTS 의존성 삭제)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projectId } = await params;
  const isNew = projectId === 'new';
  if (isNew) {
    return {
      title: '새 프로젝트 — Generator · Promptfolio',
      description: 'GPT-Image 2 DSL 에디터: 새 프로젝트',
    };
  }
  // 저장된 이름은 클라이언트에서만 알 수 있으므로 일반 타이틀 사용
  return {
    title: 'Generator · Promptfolio',
    description: 'GPT-Image 2 DSL 에디터',
  };
}

export default async function GeneratorProjectPage({ params }: Props) {
  const { locale, projectId } = await params;
  setRequestLocale(locale);

  return (
    <GeneratorView
      projectId={projectId}
      locale={locale}
      dslSections={DSL_SECTIONS}
    />
  );
}
