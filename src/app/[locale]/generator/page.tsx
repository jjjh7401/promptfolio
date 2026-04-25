// Generator 기본 페이지 — /[locale]/generator
// 첫 번째 프로젝트로 리다이렉트하는 친화적 진입점

import { redirect } from 'next/navigation';
import { MOCK_PROJECTS } from '@/lib/mock-data/projects';

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function GeneratorIndexPage({ params }: Props) {
  const { locale } = await params;

  // 첫 번째 프로젝트로 리다이렉트 (없으면 /projects로)
  const firstProject = MOCK_PROJECTS[0];
  if (firstProject) {
    redirect(`/${locale}/generator/${firstProject.id}`);
  }

  redirect(`/${locale}/projects`);
}
