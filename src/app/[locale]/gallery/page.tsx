// 갤러리 페이지 — /library로 리디렉션 (Pass 2a)
// 기존 갤러리 URL을 라이브러리 피드로 영구 리디렉션
import { redirect } from 'next/navigation';
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function GalleryPage({ params }: Props) {
  const { locale } = await params;
  redirect(`/${locale}/library`);
}
