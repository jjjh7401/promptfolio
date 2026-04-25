// 클라이언트 측에서 document.documentElement.lang을 현재 로케일과 동기화
// Next.js 16 루트 레이아웃이 정적 lang을 갖기에 동적 갱신을 별도 처리
'use client';

import { useEffect } from 'react';

export function HtmlLangSync({ locale }: { locale: string }) {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);
  return null;
}
