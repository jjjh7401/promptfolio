---
id: SPEC-PROMPTFOLIO-001
artifact: plan
version: 0.1.0
status: draft
created: 2026-04-24
updated: 2026-04-24
---

# SPEC-PROMPTFOLIO-001 — Implementation Plan

> 본 문서는 `spec.md` 요구사항을 구체 구현 전략과 마일스톤으로 전환한 문서입니다. 시간 예측은 사용하지 않으며 **Priority(High/Medium/Low) + 선후행 관계**로 순서를 기술합니다.

## 1. 기술 접근

### 1.1 핵심 스택 (확정)

- **프레임워크**: Next.js 16 App Router (React Server Components 기본)
- **스타일**: Tailwind CSS + shadcn/ui (Card / Command / Dialog / Tabs / Badge / Toast / DropdownMenu / Textarea)
- **언어**: TypeScript strict mode
- **i18n**: `next-intl` (로케일 prefix 라우팅)
- **검색 인덱스**: FlexSearch 또는 MiniSearch (클라이언트 전용, 번들 포함)
- **아이콘**: `lucide-react` (outline 계열, 뱃지와 톤 일치)
- **폰트**: Pretendard Variable (self-host via `next/font/local`) + JetBrains Mono (코드 영역)
- **패키지 매니저**: `pnpm`
- **배포**: Vercel (정적 + Edge redirect 용도)

### 1.2 데이터 파이프라인

1. 프롬프트 원본은 `content/prompts/*.json` 에 기여자가 PR/Issue 로 커밋
2. 빌드 타임에 스크립트(`scripts/build-prompt-index.ts`)가 전 파일을 집계해 `public/prompt-index.json` 과 카테고리 메타를 생성
3. 클라이언트는 초기 진입 시 인덱스를 fetch 후 FlexSearch 에 주입, 이후 요청은 전부 메모리에서 처리

### 1.3 로컬 저장소 래퍼

- `src/lib/store/collection.ts` — IndexedDB (primary) / localStorage (fallback) 자동 전환 추상화
- 모든 쓰기는 버전 태깅 후 저장해 Phase 2 의 `PromptVersion` 스키마와 호환되도록 설계

### 1.4 공유 링크 인코딩 (Phase 2)

- `src/lib/share/encode.ts` — `ShareLinkPayload` JSON → UTF-8 → `Uint8Array` → URL-safe Base64 (padding 제거)
- 디코딩 실패 또는 `v` 불일치 시 에러 바운더리로 전환

---

## 2. 모듈 구조 (제안)

```
src/
  app/
    [locale]/
      layout.tsx
      page.tsx                 # 홈
      gallery/page.tsx         # 갤러리
      p/[slug]/page.tsx        # 상세
      collection/page.tsx      # 내 컬렉션
      share/[token]/page.tsx   # 공유 뷰어 (Phase 2)
      about/page.tsx
  components/
    gallery/
      MasonryGrid.tsx
      PromptCard.tsx
      CategoryFilter.tsx
    editor/
      VariableForm.tsx         # Raycast 파싱 → 폼 렌더
      PromptPreview.tsx
      CopyButton.tsx
    search/
      CommandPalette.tsx       # ⌘K
      SearchResults.tsx
    collection/
      StarButton.tsx
      CollectionList.tsx
    ui/                        # shadcn/ui 생성 컴포넌트
  lib/
    prompts/
      parseRaycast.ts          # {argument name= ...} 파서
      substitute.ts            # 변수 치환
      index-client.ts          # FlexSearch 래퍼
    store/
      collection.ts
      versions.ts              # Phase 2
    share/
      encode.ts                # Phase 2
      decode.ts
    i18n/
      request.ts               # next-intl 설정
      messages/{ko,en}.json
  types/
    prompt.ts
content/
  prompts/*.json
  categories.json
scripts/
  build-prompt-index.ts
  validate-prompts.ts          # 스키마 검증
```

---

## 3. 마일스톤 (Priority 기반 순서)

### M0 · 프로젝트 골격 · Priority High · 선행 필수

- Next.js 16 App Router 초기화, TypeScript strict, ESLint(`eslint-config-next`) + Prettier 설정
- Tailwind + shadcn/ui 초기 컴포넌트 생성(`pnpm dlx shadcn@latest add button card badge dialog tabs command dropdown-menu toast`)
- Pretendard self-host 폰트 로딩, 다크 모드 토글 구현(`prefers-color-scheme` + 토글 persistence)
- `next-intl` 미들웨어로 로케일 prefix 강제 + ko/en 메시지 카탈로그 초기 구조
- 글로벌 a11y 토큰(포커스 링, reduced-motion 미디어 쿼리)

### M1 · 데이터 스키마 · 콘텐츠 파이프라인 · Priority High · M0 완료 후

- `src/types/prompt.ts` 타입 확정 (spec.md §5 기반)
- `content/prompts/*.json` 스키마 정의 + Zod 검증 (`scripts/validate-prompts.ts`)
- 초기 시드 프롬프트 10개 작성 (ko 5개 + en 5개, Raycast 변수 포함)
- 카테고리 메타(`categories.json`) — Use Case 10 / Style 16 / Subject 15 (research.md §3)
- 빌드 스크립트로 `public/prompt-index.json` 생성

### M2 · 갤러리 · 카드 · 뱃지 · Priority High · M1 완료 후

- `MasonryGrid.tsx` — CSS `column-count` + JS measure hybrid (이미지 비율 유지)
- `PromptCard.tsx` — 이미지(`next/image`) + 제목 + 뱃지 3종(Language / Featured / Raycast Friendly)
- 카테고리 필터 UI (Tabs for axis switch + multi-select chips)
- URL 쿼리 직렬화 + 역직렬화 (`?use_cases=...&styles=...&languages=ko`)
- `prefers-reduced-motion` 감지 시 애니메이션 제거

### M3 · 검색 · Priority High · M2 병행 가능

- FlexSearch 클라이언트 인덱스 구성 (`title`, `description`, `content` 필드)
- `CommandPalette.tsx` — ⌘K / Ctrl+K 글로벌 단축키, shadcn `Command` 활용
- 검색 결과 드롭다운(≤ 8개) + "모든 결과 보기 → /gallery?q=" 링크
- 빈 상태 UI ("조건에 맞는 프롬프트가 아직 없어요") + 필터 초기화

### M4 · 상세 페이지 · 변수 에디터 · Priority High · M1 완료 후 · M2 와 병행 가능

- Raycast 파서 (`parseRaycast.ts`) — 정규식 `/\{argument\s+name="([^"]+)"(?:\s+default="([^"]*)")?\s*\}/g`
- `VariableForm.tsx` — 변수별 라벨 + 입력 + default 안내
- `PromptPreview.tsx` — 치환 결과를 JetBrains Mono 로 렌더, 변경된 영역은 인디고 칩 하이라이트
- `CopyButton.tsx` — `navigator.clipboard.writeText` + `execCommand('copy')` fallback + Toast
- 변수 값이 비어있는 경우 원문 `{argument ...}` 토큰 유지

### M5 · My Collection (Phase 1 최소) · Priority Medium · M4 완료 후

- `lib/store/collection.ts` — IndexedDB(idb 라이브러리) primary, localStorage fallback, 공통 인터페이스
- `StarButton.tsx` — 카드/상세 별표 토글 (옵티미스틱 업데이트 + 토스트)
- `CollectionList.tsx` — 저장된 프롬프트 리스트 + 마지막 편집 변수 스냅샷 렌더
- 기본 폴더("기본") 고정, 중복 저장 시 스냅샷 갱신 로직

### M6 · 접근성 · 성능 · SEO · Priority Medium · M2~M5 각 도메인 완료 직후 점진 적용

- 라이트/다크 대비비 검증 (AXE, pa11y 도구)
- `next/image` sizes 튜닝 (갤러리 카드 320w · 상세 960w · og 1200w)
- 각 라우트 `generateMetadata` — OG / Twitter Card / canonical / hreflang
- `sitemap.xml` + `robots.txt` 자동 생성
- Lighthouse CI 연동 (Performance ≥ 90, LCP < 2.5s, CLS < 0.1)

### M7 · 오프라인 · PWA · Priority Medium · M6 완료 후

- Service Worker 구성 (Workbox 또는 `next-pwa`) — 갤러리/상세 precache
- `manifest.webmanifest` + 앱 아이콘 생성
- 오프라인 배너 컴포넌트 + `navigator.onLine` + `online`/`offline` 이벤트

### M8 · Version History (Phase 2) · Priority Low

- `PromptVersion` 스키마 활성화, `lib/store/versions.ts` 구현
- diff 라이브러리 선정 (예: `diff` 또는 `jsdiff`) 및 색상 테마 적용
- "되돌리기" 액션 + 기존 버전 보존 규칙

### M9 · Team Share (Phase 2) · Priority Low

- `encode.ts` / `decode.ts` 토큰 왕복 테스트
- `share/[token]` 읽기 전용 뷰어 라우트
- 토큰 무효 시 에러 페이지 + 갤러리 CTA
- "이 복사본을 내 컬렉션에 담기" 액션

---

## 4. 품질 게이트 (각 마일스톤 완료 기준)

- `pnpm lint`, `pnpm typecheck`, `pnpm test` 모두 통과
- 신규 컴포넌트에 Storybook 스토리 또는 최소 Playwright 스크린샷 1장
- acceptance.md 의 Given-When-Then 중 해당 도메인 항목이 통과
- 번들 분석 (`next build` + `@next/bundle-analyzer`) — 300KB gzip 초과 시 코드 분할 재검토

---

## 5. 리스크 및 대응

| 리스크 ID | 설명 | 영향 | 대응 |
|---|---|---|---|
| R-01 | 클라이언트 검색 인덱스 크기 과다 | 번들 300KB 초과, LCP 악화 | 프롬프트 500개 임계에서 서버측 Meilisearch 전환 검토 (OQ-03) |
| R-02 | IndexedDB 지원 편차 (iOS 사파리 private mode) | 컬렉션 저장 실패 | localStorage fallback + 저장 실패 시 사용자 경고 토스트 |
| R-03 | Raycast 변수 파서 엣지 케이스 (중첩 따옴표 · 다중 줄) | 치환 오류 | 파서에 유닛 테스트 20+ 케이스, 실패 시 원문 유지 fallback |
| R-04 | Next.js 16 App Router + next-intl 최신 버전 호환성 | 빌드 실패 | Context7 로 `next-intl` Next.js 16 호환 버전 확인 후 락 |
| R-05 | 오픈소스 기여자 콘텐츠 품질 편차 | 갤러리 일관성 저하 | Zod 스키마 + 이미지 크기 검증 CI + PR 템플릿 |
| R-06 | 제품명 "Promptfolio" 상표 충돌 | 리브랜딩 비용 | Phase 1 종료 전 최종 결정(OQ-01), 문자열은 환경변수 `NEXT_PUBLIC_APP_NAME` 에 집중 |
| R-07 | 공유 링크 URL 길이(Phase 2) 브라우저 한계(2048자) 초과 | 공유 실패 | 변수 스냅샷 크기 상한 + 초과 시 단축 URL 권장 안내 |

---

## 6. 의존성

- **spec.md 선결**: 본 plan 은 spec.md §3~§5 를 기준으로 작성됨. spec.md 변경 시 해당 섹션을 재동기화해야 함
- **acceptance.md**: 각 마일스톤 완료 체크리스트는 acceptance.md 의 Given-When-Then 과 일대일 매칭 필요
- **브랜드 문서**: `visual-identity.md` 의 색상·폰트·컴포넌트 매핑은 M0 에서 Tailwind config 로 고정

---

## 7. 외부 연동 · 전문가 상담 권장

spec.md 의 도메인 키워드 기반 권장:

- **Frontend 전문가(expert-frontend)**: M2(Masonry)·M3(Command Palette)·M4(에디터) — 컴포넌트 아키텍처 & 성능
- **Testing 전문가(expert-testing)**: M2~M5 완료 시 Playwright E2E 시나리오 정립
- **DevOps(expert-devops)**: Vercel 배포 + Lighthouse CI + `next-pwa` Service Worker 구성 (M6/M7)
- **Backend 전문가**: 현재 단계에서는 범위 밖. Phase 2 의 로그인 동기화가 승격되면 그 시점에 합류.

---

_Last updated: 2026-04-24_
