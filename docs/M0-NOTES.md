# M0 구현 노트 및 후속 작업

## 완료된 작업

- Next.js 16 App Router 수동 스캐폴딩 (create-next-app이 디렉토리명 대문자로 실패)
- TypeScript strict 설정 (noUncheckedIndexedAccess, noImplicitOverride 포함)
- Tailwind CSS v4 + @tailwindcss/postcss 설정
- next-intl 3.x (ko/en 로케일, localePrefix: always)
- next-themes (system default, suppressHydrationWarning)
- shadcn/ui 기본 컴포넌트: Button, Card, Badge
- i18n 메시지 파일 (ko.json, en.json)

## 후속 작업 (M1+ 에서 처리)

### 폰트 설치 (높은 우선순위)

1. `public/fonts/README.md` 참조하여 Pretendard Variable .woff2 다운로드
2. `src/app/fonts.ts` 의 localFont 호출 주석 해제
3. `src/app/[locale]/layout.tsx` 에서 폰트 className 적용:
   ```tsx
   import { pretendard } from "@/app/fonts";
   // <html className={pretendard.variable} ...>
   ```

### M2 — 갤러리 구현

- `src/app/[locale]/gallery/page.tsx` 에 FlexSearch 기반 검색 추가
- 프롬프트 JSON 데이터 시드 (`src/data/prompts/`)
- PromptCard 컴포넌트

### M4 — 상세/에디터 구현

- `src/app/[locale]/p/[slug]/page.tsx` 에 실제 콘텐츠
- Raycast 포맷 파서

### M5 — 컬렉션 구현

- `src/app/[locale]/collection/page.tsx` 에 IndexedDB 기반 스토리지
- Zustand 스토어

## 알려진 제약사항

- `create-next-app`이 디렉토리명 "Codex-Image"(대문자 포함)로 인해 실패 → 수동 스캐폴딩으로 대체
- `next-env.d.ts`는 `pnpm build` 또는 `pnpm dev` 실행 시 자동 생성됨
- shadcn/ui CLI(`pnpm dlx shadcn@latest init`)도 수동 scaffolding으로 대체

## Context7 검증 결과

- next-intl API: `defineRouting`, `createMiddleware`, `getRequestConfig`, `createNavigation`, `hasLocale` — 모두 최신 API 확인
- createNextIntlPlugin: `next-intl/plugin`에서 import — 확인
- next-themes: `ThemeProvider`, `useTheme` — 확인
- Tailwind v4 PostCSS: `@tailwindcss/postcss` 플러그인 — 확인
