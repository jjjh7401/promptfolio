// 폰트 설정 파일
// Pencil 스펙 기반: Pretendard → Inter (Google Fonts) 전환
// Inter는 woff2 파일 불필요 — next/font/google로 자동 최적화

import { Inter, JetBrains_Mono } from 'next/font/google';

// @MX:ANCHOR: [AUTO] inter - 전역 sans-serif 폰트 변수, 모든 페이지 레이아웃이 참조
// @MX:REASON: layout.tsx body className에 주입되는 필수 폰트 설정
export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

// 레거시 export alias — 기존 참조 코드가 있을 경우 호환
export const pretendardVariable = inter;
