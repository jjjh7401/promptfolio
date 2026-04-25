// 컬렉션 페이지 — /portfolio/me로 리디렉션 (Pass 2a)
// 기존 컬렉션 URL을 포트폴리오 페이지로 영구 리디렉션
import { redirect } from 'next/navigation';
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function CollectionPage({ params }: Props) {
  const { locale } = await params;
  redirect(`/${locale}/portfolio/me`);
}
