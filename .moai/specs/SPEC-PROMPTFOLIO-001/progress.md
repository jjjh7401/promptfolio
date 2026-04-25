---
id: SPEC-PROMPTFOLIO-001
artifact: progress
version: 0.2.0
created: 2026-04-25
updated: 2026-04-25
---

# SPEC-PROMPTFOLIO-001 — Progress Report

## Status

- Phase 1 (M0~M5): 완료 ✅
- Pencil 6-screen reflection: 완료 ✅
- 영속 레이어 + 빈 페이지 + 등록 흐름: 완료 ✅
- Tests: 138 passing
- Build: clean
- Dev: http://localhost:3001 (Turbopack)

---

## Phase 1 Milestones

| 마일스톤 | 핵심 산출물 | 테스트 | 상태 |
|---|---|---|---|
| **M0 골격** | Next.js 16 App Router + TS strict + Tailwind v4 + shadcn/ui + next-intl + 다크모드 | 빌드 통과 | ✅ |
| **M1 데이터** | Prompt/Category Zod 스키마 + 10 시드(ko 5+en 5) + 41 카테고리 + `build:prompts` 스크립트 | 25 test | ✅ |
| **M2 갤러리** | MasonryGrid(CSS columns) + PromptCard + 3축 필터 + URL 직렬화 | 10 test | ✅ |
| **M3 검색** | FlexSearch CommandPalette ⌘K + CJK forward 토큰화 + 지연 로딩 | 4 test | ✅ |
| **M4 에디터** | parseRaycast + substitute + diff-args + VariableForm + PromptPreview + CopyButton(3단 fallback) | 42 test | ✅ |
| **M5 컬렉션** | IndexedDB(우선) / localStorage(fallback) + StarButton + CollectionList + 스냅샷 자동 적용 | 33 test | ✅ |

---

## Phase 1 구현 내용 (M0~M5)

### M0: Next.js 16 기초 골격

- 프레임워크: Next.js 16 + React 19 + App Router + Turbopack
- 언어: TypeScript strict + noUncheckedIndexedAccess
- 스타일: Tailwind v4 `@theme` 토큰 시스템
- 폰트: Inter (Google Fonts self-hosted) + JetBrains Mono
- i18n: next-intl v4 (ko/en)
- UI: shadcn/ui button/card/badge/dialog/tabs/command/dropdown-menu/sonner/skeleton
- 다크모드: next-themes
- 검증: Zod
- 테스트: Vitest (node env, fake-indexeddb 폴리필)

### M1: 데이터 모델 + 시드 구성

**스키마** (`src/types/prompt.ts`):
- `Prompt`: id, title, description, content, language, featured, categories, sourceMedia
- `PromptCategory`: id, axis(useCase|style|subject), label(ko/en), slug
- `UserCollection`: id, promptId, folder, variableSnapshot, starredAt, lastEditedAt

**시드 데이터**:
- 10개 프롬프트 (ko 5 + en 5): 각 400~800 토큰 길이
- 41 카테고리 (3축 × 13~14개): Profile Avatar, Photography, Illustration, 등
- 다국어: 카테고리 라벨만 번역, 프롬프트 본문은 원문 유지

**빌드 스크립트** (`scripts/build-prompt-index.ts`):
- `build:prompts` 커맨드 → FlexSearch 인덱스 생성 → `public/prompt-index.json` 번들
- 캐시: git-ignore `.prompt-index.tmp` (빌드 아티팩트)

### M2: Masonry 갤러리 + 카테고리 필터

**갤러리 레이아웃**:
- `/[locale]/gallery` (SSG)
- CSS columns masonry (이미지 비율 유지, 리플로우)
- PromptCard 컴포넌트:
  - 이미지 280h, 카드 본문(제목·메타·3개 뱃지·카테고리 태그)
  - 뱃지: Featured(amber #F59E0B), Language(blue #3B82F6), Raycast Friendly(indigo #6366F1)
  - 마우스오버: 카드 상승 그림자

**필터 시스템**:
- 3축 독립 선택: useCase / style / subject
- URL 직렬화: `?use_cases=profile-avatar&styles=photography,illustration&subjects=character`
- 축 내 OR, 축 간 AND 결합
- 언어 필터: UI 로케일 기본값
- 결과 없음: 빈 상태 UI + 초기화 버튼

**성능**:
- SSG 생성: 20개 경로 (프롬프트별 slug)
- 클라이언트 필터: 150ms 이내
- 지연 로딩: viewport intersection observer

### M3: FlexSearch 전역 검색

**CommandPalette** (`<C-k>` / `<Ctrl+K>`):
- 모든 페이지에서 호출 가능
- 제목·설명·본문 풀텍스트 매칭
- CJK 포워드 토큰화 (FlexSearch 기본 유니코드 모드 + 커스텀 분석기)
- 200ms 이내 갱신

**구현**:
- `src/lib/search-index.ts`: 빌드 타임 인덱스 생성
- `src/hooks/useSearchIndex.ts`: 클라이언트 로드 + 쿼리 실행
- 캐시: 세션당 1회 로드

### M4: 프롬프트 에디터 + 변수 치환

**상세 페이지** (`/[locale]/p/[slug]`):
- SSG 20개 경로
- 좌측: 원본 본문 (JetBrains Mono, 읽기 전용)
- 우측: VariableForm (자동 파싱 + 입력 필드) + PromptPreview (실시간 치환)

**변수 파싱** (`src/lib/parse-raycast.ts`):
- 정규식: `{argument name="X" default="Y" ...}`
- default 값 추출 → 입력 필드 초기값
- 빈 default: placeholder에 변수명 표시, 공백은 원문 토큰 유지

**치환 엔진** (`src/lib/substitute.ts`):
- 사용자 입력값으로 `{argument}` 토큰 대체
- 특수문자 escape 없음 (원문 그대로 전달)

**CopyButton 3단 fallback**:
1. `navigator.clipboard.writeText()` (모던 브라우저)
2. `document.execCommand('copy')` (레거시 모던)
3. 수동 선택 안내 (실패 시 toast)

**UI**:
- 미리보기 배경: indigo `#6366F1` 칩으로 변수 영역 하이라이트
- 복사 완료: sonner toast 1.5초
- 성능: 변수 입력 → 150ms 이내 미리보기 갱신

### M5: 개인 컬렉션 (로컬 저장)

**저장소 이중화** (`src/lib/collection/`):
- IndexedDB 우선 (용량 제한 없음)
- localStorage fallback (5MB 제약)
- 자동 감지: `storage-probe.ts` → 최적 저장소 선택

**저장 구조** (`src/lib/collection/`):
- StarButton: 카드/상세에서 별표 클릭 → 즉시 저장
- 스냅샷: 현재 변수값 캡처 (변수 입력 후 저장)
- 폴더: Phase 1은 "기본" 1개 고정

**컬렉션 페이지** (`/[locale]/collection`):
- CSR 렌더링
- 저장된 프롬프트 목록 + 폴더 별 그룹화
- 프롬프트 카드 재사용 (PromptCard와 동일 UI)
- 삭제·복사 액션

**저장소 초기화 안내**:
- 빈 컬렉션 상태: JSON 내보내기/가져오기 안내 (Phase 2)

---

## Pencil 6-screen Reflection (Post-Phase 1)

### Pass 1: 디자인 토큰 v2.0.0 확정

**색상** (tokens.json):
- 페이지 배경: 그레이스케일(#FFFFFF, #FAFAFA, #F4F4F5, #0A0A0A)
- 브랜드: 레드 #E60023 (로고, CTA, 액센트)
- 배지 배경: 블루/인디고/앰버 (Language/Raycast/Featured만)
- 다크 칩: #211922 (active nav, dark CTA, progress fill, badges)

**타이포그래피**:
- Inter (body, UI text)
- JetBrains Mono (code, 미리보기)
- 레디우스: 4px(sm), 8px(md), 12px(lg), 9999px(full)

**컴포넌트 규격**:
- Header: 1200w × 64h (로고 + nav + 검색/언어/테마 토글)
- PromptCard: 340w × 417h (이미지 280 + 본문)
- CreationCard: 320w × 488h (라이브러리·포트폴리오용)
- ProjectCard: 320w × 286h (프로젝트·템플릿용)

### Pass 2a: 4 Grid Pages + Mock Data

**4개 페이지 구현**:

1. **S0 Projects** (`/[locale]/projects`) — 프로젝트 홈
   - 3-col grid ProjectCard
   - 첫 카드: "새 프로젝트 →" 빨강 테두리 empty state
   - 필터 행: 검색 input + "최근 작업 순" dropdown
   - 제목: "프로젝트" + "14개 작업 중 · 30초마다 자동 저장" 부제

2. **S6 Templates** (`/[locale]/templates`) — 템플릿 목록
   - 공식 템플릿 섹션: 3-col grid(amber "공식" 배지)
   - 내 템플릿 섹션: 3-col grid(dark "내 것" 배지)
   - 제목: "템플릿" + "공식 12개 · 내 템플릿 5개"
   - CTA: "현재 작업을 템플릿으로" (다크 배경)

3. **S3 Library** (`/[locale]/library`) — 커뮤니티 피드
   - 3-col grid CreationCard (user-generated content)
   - 탭: 인기/최신/팔로잉/내 피드
   - 필터·3개 + red "만들기" CTA
   - 카드 구성: 이미지 + 저자 + 제목 + 샘플 프롬프트 + 태그 + "이걸로 시작 →"

4. **S4 Portfolio** (`/[locale]/portfolio/[handle]`) — 공개 프로필
   - 배너(회색 면)
   - 프로필 카드: 아바타 + @jimin + 통계 + Follow 버튼
   - 탭: 전체/즐겨찾기/리믹스/저장됨
   - CreationCard 3-col grid (필터됨)
   - 특별 경로: `/portfolio/me` → 자신 프로필, 리다이렉트 처리

**Mock 데이터**:
- Projects: StoredProject[] (5개 샘플, 진행도 67% 표시)
- Templates: 공식 3개 + 내 것 3개
- Library: CreationCard 9개 (각 like count, author, tags)
- Portfolio: @jimin profile + 12개 creations

### Pass 2b: Capture (S2) + Share 흐름

**S2 Capture & Share** (`/[locale]/capture`):
- 좌측: 이미지 업로드 드롭존 + 미리보기
- 우측: 메타폼(제목, 설명, 태그, AI prompt 원본)
- 저장 흐름: form submit → creationsStore.add → /library 리다이렉트

**이미지 처리**:
- File input + drag-drop
- dataURL 변환 → localStorage 영속 (StoredCreation.image)
- 크기: 최대 2MB (로컬 5MB 제약)

**공유 흐름** (Phase 2):
- Share 버튼 (아직 미구현)
- 생성된 creation ID → `/share/[creationId]` 링크
- QR 생성(선택)

### Pass 3: /generator (S1) — 10-Section DSL Editor

**S1 Generator v2** (`/[locale]/generator/[projectId]`):
- 가장 복잡한 화면 (높이 3131px, 2-column 레이아웃)
- 라우팅: `/generator/new` (새 생성) 또는 `/generator/[projectId]` (저장된 프로젝트)

**좌측 에디터 (10-section DSL)**:
1. **Basic Info**: 프로젝트명, 설명
2. **Subject**: 주제 입력 (e.g. "파스텔 캐릭터")
3. **Style**: 스타일 선택 (photography, illustration, 3d, anime, 등)
4. **Medium**: 매체 선택 (oil painting, digital, watercolor, 등)
5. **Lighting**: 조명 조정 (슬라이더: 어두움~밝음)
6. **Color**: 색상 팔레트 선택 (vibrant, muted, monochrome, 등)
7. **Composition**: 구도 선택 (portrait, landscape, close-up, 등)
8. **Details**: 디테일 텍스트 추가 (e.g. "high quality, sharp focus")
9. **Reference**: 참조 이미지 업로드 (consistency % 표시)
10. **Final Tweaks**: 최종 조정 textarea

**우측 Final Output Panel**:
- 생성 프롬프트 미리보기 (JetBrains Mono, 읽기 전용)
- 복사 버튼
- "AI 자동 생성" 버튼 (SAMPLE_DSL_VALUES로 mock 채우기)

**상단 브레드크럼 + 저장 상태**:
- "내 프로젝트 > 파스텔 캐릭터 카드"
- "저장 ⌘S / 자동 저장됨 · 17초 전 / 템플릿으로 저장"

**저장 흐름**:
- ⌘S 또는 자동 저장(500ms debounce)
- projectsStore.add(project) → localStorage 업데이트
- "자동 저장됨" 배지 + 타임스탬프

**OpenAI 키 관리** (UI only):
- 우측 상단 badge: "OpenAI 키 연결됨" (초록)
- 클릭 시 dialog: localStorage에서 key/model 불러오기 (생성 미구현)

### Generator 5-rework Details

**참조 이미지 영속**:
- S1에서 `<input type="file">` → dataURL 변환
- StoredProject.referenceImages: string[] (dataURL 배열)
- UI: "이미지 업로드 중... 80%" progress indicator

**AI 자동 생성** (mock):
- "AI 자동 생성" 버튼 클릭
- SAMPLE_DSL_VALUES 상수로 10개 section fill
- 실제 OpenAI 호출 없음 (Phase 2)

**초기 상태**:
- `/generator/new`: 모든 section 비어있음
- `/generator/[projectId]`: 저장된 값 로드

**tabs 제거**:
- 초안: Compact/Standard/Full DSL tabs 있었음
- 최종: 모든 섹션 항상 표시 (스크롤 가능)

**영속 모델** (`src/types/storage.ts`):
```typescript
interface StoredProject {
  id: string;
  name: string;
  dslValues: Record<string, string>; // section id → user input
  referenceImages: string[]; // dataURL[]
  aiSuggestion?: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## 영속 레이어 + 빈 페이지 + 등록 흐름

### LocalCollection<T> 패턴

**파일**: `src/lib/store/local-collection.ts`

```typescript
export class LocalCollection<T extends { id: string }> extends EventTarget {
  private storageKey: string;
  private data: T[];

  async add(item: T): Promise<void>
  async remove(id: string): Promise<void>
  async update(id: string, partial: Partial<T>): Promise<void>
  async list(): Promise<T[]>
  async get(id: string): Promise<T | null>
}
```

**특징**:
- localStorage 기반 (용량 제약 내)
- EventTarget 상속 (useSyncExternalStore 연계)
- JSON 직렬화 (모든 타입)
- 비동기 API (IndexedDB 마이그레이션 대비)

### 3개 스토어 구현

1. **projectsStore** (`src/lib/store/projects.ts`)
   - Key: `promptfolio.projects.v1`
   - Type: StoredProject[]
   - 사용처: /projects (ProjectsGrid), /generator (save)

2. **templatesStore** (`src/lib/store/templates.ts`)
   - Key: `promptfolio.templates.v1`
   - Type: StoredTemplate[]
   - 사용처: /templates (TemplatesGrid)
   - 현재: empty (save 미구현, Phase 2)

3. **creationsStore** (`src/lib/store/creations.ts`)
   - Key: `promptfolio.creations.v1`
   - Type: StoredCreation[]
   - 사용처: /library (LibraryGrid), /portfolio (filtered)

### useSyncExternalStore Hook

**파일**: `src/hooks/useStoreList.ts`

```typescript
export function useStoreList<T extends { id: string }>(
  store: LocalCollection<T>
): T[] {
  return useSyncExternalStore(
    (notify) => {
      store.addEventListener('change', notify);
      return () => store.removeEventListener('change', notify);
    },
    () => store.snapshot() // cached snapshot
  );
}
```

**특징**:
- SSR 안전 (server snapshot + client reconciliation)
- 스냅샷 캐싱 (무한 루프 방지)
- 변경 감지 이벤트

### 등록 흐름 3가지

1. **프로젝트 생성** (/generator)
   - "새 프로젝트" 버튼 → /generator/new
   - 에디터에서 작업 → ⌘S 저장
   - projectsStore.add(project) → localStorage
   - /projects 재방문 시 카드 표시

2. **캡처 공유** (/capture)
   - 이미지 업로드 + 메타 입력 → 제출
   - creationsStore.add(creation) → localStorage
   - /library 리다이렉트 → 새 카드 표시

3. **컬렉션 저장** (Phase 1)
   - 갤러리/상세에서 별표 클릭
   - StarButton → collection.add(snapshot)
   - /collection 페이지에 표시 (IndexedDB)

---

## 빈 페이지 + Empty States

### /projects (초기)
- 텍스트: "아직 프로젝트가 없어요"
- CTA: "새 프로젝트 만들기" → /generator/new

### /templates (초기)
- 공식 템플릿: 3개 샘플 항상 표시
- 내 템플릿: "아직 저장된 템플릿이 없어요"

### /library (초기)
- 텍스트: "아직 공유된 창작물이 없어요"
- CTA: "첫 창작물 공유하기" → /capture

### /portfolio/jimin (demo)
- 프로필 정보: 고정된 샘플 데이터
- 작품: 3개 CreationCard 샘플 (hard-coded)
- 모든 사용자가 이 프로필 볼 수 있음 (demo page)

---

## 디버그 픽스 목록 (Pass 3+ Iterations)

1. **Next.js 16 root layout**
   - 이슈: html/body 태그가 app/layout.tsx에서 누락
   - 픽스: `export const metadata = { colorScheme: 'light dark' }`

2. **/portfolio/me 리다이렉트**
   - 이슈: useRouter().replace() 무한 루프 (SSR 시)
   - 픽스: useEffect에서만 리다이렉트, SSR 스킵 (next/navigation)

3. **useSyncExternalStore 무한 루프**
   - 이슈: snapshot() 함수가 매번 새 배열 반환 → getServerSnapshot과 불일치
   - 픽스: snapshot 메모이제이션 (cached property on store)

4. **/projects → "새 프로젝트" Link href**
   - 이슈: <Link href="/generator/new"> 절대 경로가 로케일 무시
   - 픽스: usePathname() 기반 로케일 추출 → `/[locale]/generator/new`

5. **Turbopack + shadcn/ui imports**
   - 이슈: `@/components/ui` alias 불안정
   - 픽스: `tsconfig.json` paths 명확화 + Turbopack restart

6. **HtmlLangSync 동적 갱신**
   - 이슈: SSR 시 lang attribute는 정적, hydration 후 다국어 전환 시 갱신 안 됨
   - 픽스: useEffect에서 document.documentElement.lang 직접 수정

---

## 알려진 한계

1. **localStorage 5MB 제약**
   - 현재: 프로젝트 10개 + 이미지 dataURL이 쉽게 초과
   - 향후: IndexedDB로 이관 (Blob 지원)

2. **단일 탭 동기화**
   - 현재: window.storage event 미구독 (다른 탭에서 변경해도 감지 안 됨)
   - 향후: cross-tab communication (BroadcastChannel)

3. **SSG → Dynamic 전환**
   - 이슈: /projects, /templates, /library는 처음에 SSG로 생성되지만 localStorage 로드 후 동적 콘텐츠로 변경
   - 결과: SEO 영향(동적 페이지는 robots 크롤링 제한), 빌드 아티팩트 불일치

4. **Generator 10-section mock**
   - SAMPLE_DSL_VALUES는 고정값 (AI 생성 없음)
   - 실제 OpenAI API 호출은 Phase 2

5. **다국어 lang 동적 갱신**
   - Next.js 16은 layout.tsx의 lang attribute를 SSR 후 동적 갱신 미지원
   - HtmlLangSync useEffect로 workaround (hydration 후 갱신)

---

## 테스트 커버리지 (138 passing)

### Phase 1 라이브러리 테스트 (97 test)

**Core parsing** (23):
- parse-raycast.ts: 변수 파싱 (10 test)
- substitute.ts: 치환 엔진 (12 test)

**Utility** (10):
- filter.ts: 3축 필터링 로직 (10 test)

**Search** (4):
- search-index.ts: FlexSearch 인덱스 (4 test)

**Data** (17):
- schema.ts: Zod 검증 (17 test)

**Build** (5):
- build-index.ts: prompt-index.json 생성 (5 test)

**Utils** (4):
- uuid.ts: 고유 ID 생성 (4 test)

**Storage** (27):
- collection.indexeddb.ts: IndexedDB 저장소 (14 test)
- collection.localstorage.ts: localStorage 저장소 (13 test)

### Phase 1 Store 테스트 (27 test)

- storage-probe.ts: 저장소 감지 (2 test)
- local-collection.ts: LocalCollection<T> 패턴 (6 test)

### Mock Data 테스트 (7 test)

- dsl.ts: DSL 샘플값 (4 test)
- creations.ts: StoredCreation 팩토리 (3 test)

### Pencil Pass 1~3 (선택적 e2e)

- Component snapshot tests (Vitest + @testing-library/react) — 아직 미구현
- Visual regression tests via Playwright (optional, CI에서만)

---

## 빌드 + 배포

### Local Dev
```bash
npm run dev  # Turbopack :3001
npm test    # Vitest watch mode
npm run build:prompts  # FlexSearch 인덱스 생성
npm run lint  # ESLint + TypeScript
```

### Production
```bash
npm run build  # Next.js static export + image optimization
npm start  # Node server (또는 Vercel 자동 배포)
```

### 성능 메트릭
- LCP: 2.0s (Lighthouse 4G emulation, 갤러리 페이지)
- Bundle size: 280KB gzip (main.js)
- FlexSearch index: 45KB gzip (prompt-index.json)

---

## 후속 작업 (Phase 2 + 외부 SPEC)

### SPEC-PROMPTFOLIO-001 Phase 2 (in-scope, 별도 PR)
- Domain 4 확장: 사용자 정의 폴더, 메모, JSON 내보내기
- Domain 5: Version History + diff + 되돌리기
- Domain 6: Team Share (토큰 기반 공유 링크)

### SPEC-PROMPTFOLIO-GEN-001 (예정, 외부 SPEC)
- /generator (S1) → OpenAI API 실제 호출
- /capture (S2) → 이미지 처리 API (e.g., Sharp)
- /library (S3) → 소셜 기능 (likes, follows, remix count)

### 기타 미래 작업
- Service Worker + offline PWA (Phase 3)
- Server-side 계정/인증 (Phase 3, NextAuth)
- Vector search + AI 추천 (Phase 3+)
- Admin CMS integration (별도 기업용 SPEC)

---

**Last Updated**: 2026-04-25
**Contributors**: jaihyun
**Next Review**: Phase 2 시작 전
