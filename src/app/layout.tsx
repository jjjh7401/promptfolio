// 루트 레이아웃 — Next.js 16 요구사항: <html>/<body> 필수
// Inter + JetBrains Mono 폰트 변수는 정적이므로 루트 body에 적용
// <html lang>은 [locale] 레이아웃에서 클라이언트로 동적 갱신
import type { Metadata } from 'next';
import { inter, jetbrainsMono } from '@/app/fonts';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: 'Promptfolio',
  description: '크리에이터를 위한 AI 프롬프트 큐레이션 도구',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable}`}>
        {children}
      </body>
    </html>
  );
}
