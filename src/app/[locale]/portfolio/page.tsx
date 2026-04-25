// /portfolio 진입 시 /portfolio/me로 리디렉션 (Header 네비 진입점)
// /portfolio/me는 다시 /portfolio/{ME_HANDLE}로 이어짐
import { redirect } from 'next/navigation';
import { routing } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function PortfolioIndexPage({ params }: Props) {
  const { locale } = await params;
  redirect(`/${locale}/portfolio/me`);
}
