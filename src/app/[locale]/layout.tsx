// 로케일 레이아웃 — 메시지 로드 + Provider 트리
// Next.js 16: <html>/<body>는 루트 레이아웃 소관. 여기서는 NextIntlClientProvider 등 컨텍스트만 제공
import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/theme-provider';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CommandPalette } from '@/components/search/CommandPalette';
import { HtmlLangSync } from '@/components/HtmlLangSync';
import { loadPromptIndex } from '@/lib/prompts/load-index.server';
import { routing } from '@/i18n/routing';

type Locale = (typeof routing.locales)[number];

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: {
    template: '%s | Promptfolio',
    default: 'Promptfolio',
  },
  description: '크리에이터를 위한 AI 프롬프트 큐레이션 도구',
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // 지원되지 않는 로케일 처리
  if (!routing.locales.includes(locale as Locale)) {
    notFound();
  }

  // 정적 렌더링 활성화
  setRequestLocale(locale);

  // 서버 측에서 메시지 로드
  const messages = await getMessages();

  // CommandPalette용 프롬프트 목록 로드 (검색 인덱스 빌드에 사용)
  const { prompts } = await loadPromptIndex();

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <NextIntlClientProvider messages={messages}>
        {/* document.documentElement.lang을 현재 locale로 동기화 */}
        <HtmlLangSync locale={locale} />
        {/* 전역 헤더 */}
        <Header locale={locale} />
        {/* 전역 Command Palette — 모든 페이지에서 ⌘K 사용 가능 */}
        <CommandPalette prompts={prompts} locale={locale} />
        {children}
        {/* 전역 Footer */}
        <Footer />
        {/* sonner 토스트 컨테이너 — CopyButton에서 사용 */}
        <Toaster richColors />
      </NextIntlClientProvider>
    </ThemeProvider>
  );
}
