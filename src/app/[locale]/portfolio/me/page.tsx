// portfolio/me → portfolio/jimin 서버사이드 리디렉션
// 'me' 핸들은 로그인 유저의 포트폴리오를 가리키는 약어
import { redirect } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ME_HANDLE } from '@/lib/mock-data/portfolio';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function PortfolioMePage({ params }: Props) {
  const { locale } = await params;
  redirect(`/${locale}/portfolio/${ME_HANDLE}`);
}
