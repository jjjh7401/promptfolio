---
id: promptfolio-structure
name: 코드베이스 구조
type: reference
created: 2026-04-25
updated: 2026-04-25
---

# Promptfolio — 코드베이스 구조

## 1. 디렉토리 구조 (overview)

```
.
├── src/
│   ├── app/
│   │   ├── [locale]/
│   │   │   ├── page.tsx          (home)
│   │   │   ├── gallery/          (→ /library redirect 307)
│   │   │   ├── collection/       (→ /portfolio/me redirect 307)
│   │   │   ├── p/
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx  (prompt detail, SSG 20 routes)
│   │   │   ├── projects/
│   │   │   │   └── page.tsx      (ProjectsGrid + empty state)
│   │   │   ├── templates/
│   │   │   │   └── page.tsx      (TemplatesGrid)
│   │   │   ├── library/
│   │   │   │   └── page.tsx      (LibraryGrid + empty state)
│   │   │   ├── portfolio/
│   │   │   │   ├── [handle]/
│   │   │   │   │   └── page.tsx  (PortfolioView, dynamic)
│   │   │   │   └── me/
│   │   │   │       └── page.tsx  (me profile redirect)
│   │   │   ├── generator/
│   │   │   │   └── [projectId]/
│   │   │   │       └── page.tsx  (DSL editor client)
│   │   │   ├── capture/
│   │   │   │   └── page.tsx      (upload form client)
│   │   │   ├── about/
│   │   │   │   └── page.tsx      (about page)
│   │   │   ├── layout.tsx        (locale layout + header)
│   │   │   └── error.tsx
│   │   ├── layout.tsx            (root layout html/body)
│   │   └── not-found.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx        (Pencil node Nzl0l)
│   │   │   ├── Footer.tsx
│   │   │   └── HtmlLangSync.tsx  (client: sync html lang)
│   │   ├── gallery/
│   │   │   ├── MasonryGrid.tsx
│   │   │   ├── PromptCard.tsx    (Pencil node PfBC9)
│   │   │   └── BadgeTrio.tsx     (Featured/Language/Raycast)
│   │   ├── creations/
│   │   │   ├── CreationCard.tsx  (Pencil node UKdry)
│   │   │   ├── CreationList.tsx
│   │   │   └── CreationForm.tsx  (Capture: upload + meta)
│   │   ├── projects/
│   │   │   ├── ProjectsGrid.tsx
│   │   │   ├── ProjectCard.tsx   (Pencil node 8PfUY)
│   │   │   └── EmptyProject.tsx
│   │   ├── templates/
│   │   │   ├── TemplatesGrid.tsx
│   │   │   ├── TemplateCard.tsx  (reuse ProjectCard)
│   │   │   └── EmptyTemplate.tsx
│   │   ├── portfolio/
│   │   │   ├── PortfolioView.tsx
│   │   │   ├── ProfileCard.tsx   (avatar + @handle + stats)
│   │   │   ├── PortfolioTabs.tsx
│   │   │   └── PortfolioGrid.tsx (filter CreationCard)
│   │   ├── library/
│   │   │   ├── LibraryGrid.tsx
│   │   │   ├── LibraryTabs.tsx   (인기/최신/팔로잉/내피드)
│   │   │   └── EmptyLibrary.tsx
│   │   ├── generator/
│   │   │   ├── GeneratorView.tsx (main 2-column layout)
│   │   │   ├── DSLForm.tsx       (10-section left panel)
│   │   │   ├── DSLSection/
│   │   │   │   ├── SubjectSection.tsx
│   │   │   │   ├── StyleSection.tsx
│   │   │   │   ├── MediumSection.tsx
│   │   │   │   ├── LightingSection.tsx
│   │   │   │   ├── ColorSection.tsx
│   │   │   │   ├── CompositionSection.tsx
│   │   │   │   ├── DetailsSection.tsx
│   │   │   │   ├── ReferenceSection.tsx (image upload)
│   │   │   │   └── TweaksSection.tsx
│   │   │   ├── FinalOutput.tsx   (right panel)
│   │   │   ├── SaveStatus.tsx    (auto-saved badge)
│   │   │   └── AIGenerateButton.tsx (mock trigger)
│   │   ├── search/
│   │   │   └── CommandPalette.tsx (⌘K global search)
│   │   ├── collection/
│   │   │   ├── StarButton.tsx    (heart icon for favorites)
│   │   │   └── CollectionList.tsx (legacy, /portfolio/me 사용)
│   │   ├── home/
│   │   │   ├── Hero.tsx
│   │   │   ├── HowItWorks.tsx
│   │   │   ├── Featured.tsx
│   │   │   └── CTA.tsx
│   │   ├── ui/
│   │   │   ├── button.tsx        (shadcn/ui base)
│   │   │   ├── card.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── command.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── switch.tsx
│   │   │   ├── textarea.tsx
│   │   │   └── sonner.tsx        (toast notifications)
│   ├── lib/
│   │   ├── prompts/
│   │   │   ├── load-index.ts     (loadPromptIndex -> prompt[])
│   │   │   ├── parse-raycast.ts  ({argument} parsing)
│   │   │   ├── substitute.ts     (variable substitution)
│   │   │   └── diff-args.ts      (diff between versions)
│   │   ├── store/
│   │   │   ├── local-collection.ts (LocalCollection<T> base class)
│   │   │   ├── projects.ts       (projectsStore instance)
│   │   │   ├── templates.ts      (templatesStore instance)
│   │   │   ├── creations.ts      (creationsStore instance)
│   │   │   └── collection/
│   │   │       ├── indexeddb.ts  (IndexedDB adapter)
│   │   │       └── localstorage.ts (localStorage adapter)
│   │   ├── search/
│   │   │   ├── search-index.ts   (FlexSearch build-time)
│   │   │   └── load-search.ts    (client-side search instance)
│   │   ├── utils/
│   │   │   ├── uuid.ts           (generateUUID)
│   │   │   ├── storage-probe.ts  (detect IndexedDB support)
│   │   │   ├── filter.ts         (3-axis filter logic)
│   │   │   └── cn.ts             (classnames helper)
│   │   ├── mock-data/
│   │   │   ├── dsl.ts            (SAMPLE_DSL_VALUES)
│   │   │   └── creations.ts      (StoredCreation fixtures)
│   │   └── constants.ts          (magic numbers, defaults)
│   ├── hooks/
│   │   ├── useSearchIndex.ts     (load + query FlexSearch)
│   │   ├── useStoreList.ts       (useSyncExternalStore hook)
│   │   ├── useLocalStorage.ts    (generic storage hook)
│   │   └── useDebounce.ts        (form debounce)
│   ├── i18n/
│   │   ├── messages/
│   │   │   ├── ko.json           (ko translations)
│   │   │   └── en.json           (en translations)
│   │   ├── routing.ts            (locale config)
│   │   ├── navigation.ts         (usePathname locale detection)
│   │   └── request.ts            (getRequestConfig)
│   ├── types/
│   │   ├── prompt.ts             (Prompt, PromptCategory)
│   │   ├── storage.ts            (StoredProject, StoredCreation, etc)
│   │   └── index.ts
│   ├── styles/
│   │   ├── globals.css           (@theme tokens, base styles)
│   │   └── markdown.css
│   └── middleware.ts             (next-intl locale routing)
├── content/
│   ├── prompts/
│   │   ├── profile-avatar/
│   │   │   ├── jimin-portrait.json
│   │   │   ├── founder-headshot.json
│   │   │   └── ... (5 prompts)
│   │   ├── photography/
│   │   │   └── ... (2 prompts)
│   │   └── ... (other categories, 10 total)
│   └── categories.json           (41 category definitions)
├── public/
│   ├── images/
│   │   ├── featured/             (5 hero images)
│   │   └── ... (gallery images referenced in prompts)
│   ├── prompt-index.json         (generated by build:prompts)
│   ├── sitemap.xml               (auto-generated)
│   ├── robots.txt
│   └── favicon.ico
├── scripts/
│   └── build-prompt-index.ts     (FlexSearch indexing)
├── __tests__/
│   ├── lib/
│   │   ├── parse-raycast.test.ts
│   │   ├── substitute.test.ts
│   │   ├── diff-args.test.ts
│   │   ├── filter.test.ts
│   │   ├── search-index.test.ts
│   │   ├── load-index.test.ts
│   │   └── schema.test.ts
│   ├── hooks/
│   │   └── useStoreList.test.ts
│   ├── store/
│   │   ├── local-collection.test.ts
│   │   ├── collection.indexeddb.test.ts
│   │   ├── collection.localstorage.test.ts
│   │   └── storage-probe.test.ts
│   ├── utils/
│   │   └── uuid.test.ts
│   └── mock-data/
│       ├── dsl.test.ts
│       └── creations.test.ts
├── .moai/
│   ├── specs/
│   │   └── SPEC-PROMPTFOLIO-001/
│   │       ├── spec.md
│   │       ├── progress.md
│   │       ├── plan.md
│   │       └── acceptance.md
│   ├── project/
│   │   ├── product.md
│   │   ├── structure.md (this file)
│   │   ├── tech.md
│   │   └── brand/
│   │       ├── brand-voice.md
│   │       ├── target-audience.md
│   │       └── visual-identity.md
│   ├── design/
│   │   ├── pencil-extracted.md
│   │   └── research.md
│   └── config/
│       └── sections/
│           ├── user.yaml
│           ├── language.yaml
│           └── quality.yaml
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
└── vitest.config.ts
```

---

## 2. 핵심 데이터 흐름

### Flow 1: 갤러리·검색 (Phase 1 도메인)

```
빌드 타임:
  content/prompts/*.json → scripts/build-prompt-index.ts
    ↓
  FlexSearch index 생성 → public/prompt-index.json

런타임:
  /[locale]/gallery (SSG)
    ↓
  loadPromptIndex() → memory로 캐시
    ↓
  CommandPalette: 텍스트 입력 → FlexSearch.search() → 결과
    ↓
  MasonryGrid: 필터 적용 → PromptCard 렌더
```

### Flow 2: 프로젝트 관리 (Pencil S0, S1)

```
클라이언트:
  /[locale]/projects (CSR)
    ↓
  useStoreList(projectsStore) → ProjectCard[] 렌더

  /[locale]/generator/[projectId] (CSR)
    ↓
  GeneratorView: DSLForm(좌측) + FinalOutput(우측)
    ↓
  ⌘S 또는 500ms 자동 저장
    ↓
  projectsStore.add(StoredProject)
    ↓
  localStorage `promptfolio.projects.v1` 업데이트
    ↓
  EventTarget 'change' → useStoreList() 재렌더
```

### Flow 3: 캡처·라이브러리 (Pencil S2, S3, S4)

```
클라이언트:
  /[locale]/capture (CSR)
    ↓
  CreationForm: 이미지 업로드 + 메타
    ↓
  dataURL 변환
    ↓
  제출 → creationsStore.add(StoredCreation)
    ↓
  localStorage `promptfolio.creations.v1` 업데이트
    ↓
  /[locale]/library 리다이렉트
    ↓
  LibraryGrid: useStoreList(creationsStore) → CreationCard[]

  /[locale]/portfolio/[handle] (Dynamic CSR)
    ↓
  useStoreList(creationsStore) 필터링 (author = handle)
    ↓
  PortfolioGrid: CreationCard 렌더
```

### Flow 4: 컬렉션 (Phase 1, IndexedDB)

```
클라이언트:
  PromptCard / PromptDetail
    ↓
  StarButton 클릭
    ↓
  collection.add(UserCollection)
    ↓
  IndexedDB `promptfolio_collection_v1` 저장
    ↓
  CollectionList: 저장된 프롬프트 목록
```

---

## 3. 라우트 트리 + 렌더 전략

```
/ → /[locale]/ (런타임 redirect)

/[locale]/
  ├── page.tsx               [SSG] home (hero + featured)
  ├── gallery/               [307 → /library]
  ├── collection/            [307 → /portfolio/me]
  ├── p/[slug]/
  │   └── page.tsx          [SSG] prompt detail (20 경로)
  ├── projects/
  │   └── page.tsx          [CSR] ProjectsGrid + empty
  ├── templates/
  │   └── page.tsx          [CSR] TemplatesGrid + official
  ├── library/
  │   └── page.tsx          [CSR] LibraryGrid + empty
  ├── portfolio/
  │   ├── [handle]/
  │   │   └── page.tsx      [Dynamic CSR] 공개 프로필
  │   └── me/
  │       └── page.tsx      [CSR] 자신 프로필 (redirect)
  ├── generator/
  │   └── [projectId]/
  │       └── page.tsx      [CSR] DSL editor (new or existing)
  ├── capture/
  │   └── page.tsx          [CSR] upload form
  └── about/
      └── page.tsx          [SSG] about page

layout.tsx (root)
  └── [locale]/layout.tsx   (Header + Footer + locale context)
```

**렌더 전략**:
- **SSG**: home, /p/[slug] (프롬프트 20개)
- **CSR**: projects, templates, library, portfolio, generator, capture
- **Dynamic**: portfolio/[handle]

---

## 4. LocalCollection 패턴

```
LocalCollection<T>
  extends EventTarget
  ├── storageKey: string
  ├── data: T[]
  ├── snapshot: T[] (memoized)
  │
  ├── add(item: T)        → localStorage 업데이트 + 'change' 이벤트
  ├── remove(id: string)  → localStorage 업데이트 + 'change' 이벤트
  ├── update(id, partial) → localStorage 업데이트 + 'change' 이벤트
  ├── list(): T[]         → snapshot() 반환 (memoized)
  └── get(id: string): T|null
    
UseStoreList Hook:
  useSyncExternalStore(
    (notify) => {
      store.addEventListener('change', notify)
      return () => store.removeEventListener('change', notify)
    },
    () => store.snapshot()  // cached
  )
```

**3개 인스턴스**:
1. `projectsStore` → StoredProject[]
2. `templatesStore` → StoredTemplate[]
3. `creationsStore` → StoredCreation[]

---

## 5. 저장소 키 (localStorage)

| Key | Type | 예시 |
|---|---|---|
| `promptfolio.projects.v1` | JSON (StoredProject[]) | `[{id, name, dslValues, ...}]` |
| `promptfolio.templates.v1` | JSON (StoredTemplate[]) | `[]` (currently empty) |
| `promptfolio.creations.v1` | JSON (StoredCreation[]) | `[{id, image, title, tags, ...}]` |
| `promptfolio.openai.key` | string | API key (localStorage, not secure) |
| `promptfolio.openai.model` | string | e.g. "gpt-image-2" |
| `promptfolio.draft.{projectId}.name` | string | 프로젝트명 draft |
| `promptfolio_collection_v1` | JSON (UserCollection[]) | [Phase 1 favorites] |

---

## 6. 타입 정의 (src/types/)

### prompt.ts
```typescript
interface Prompt {
  id: string;
  title: string;
  description: string;
  content: string;        // {argument} 문법
  language: 'ko' | 'en';
  featured: boolean;
  categories: { useCases: string[], styles: string[], subjects: string[] };
  sourceMedia: string[];
  createdAt: string;
}

interface PromptCategory {
  id: string;
  axis: 'useCase' | 'style' | 'subject';
  label: { ko: string, en: string };
  slug: string;
}
```

### storage.ts
```typescript
interface StoredProject {
  id: string;
  name: string;
  dslValues: Record<string, string>;    // section id → value
  referenceImages: string[];            // dataURL[]
  aiSuggestion?: string;
  createdAt: string;
  updatedAt: string;
}

interface StoredCreation {
  id: string;
  image: string;                        // dataURL
  title: string;
  description?: string;
  tags: string[];
  originalPrompt: string;
  author: string;                       // @handle
  createdAt: string;
}

interface StoredTemplate {
  id: string;
  name: string;
  dslValues: Record<string, string>;
  official: boolean;
  createdAt: string;
}

interface UserCollection {
  id: string;
  promptId: string;
  variableSnapshot: Record<string, string>;
  starredAt: string;
}
```

---

## 7. 컴포넌트 의존성 그래프 (단순화)

```
Header ← 모든 [locale] 페이지
  ├── CommandPalette
  ├── LanguageToggle
  ├── ThemeToggle
  └── Logo + Nav

ProjectsGrid
  └── ProjectCard (ProjectCard × N, grid 3-col)

TemplatesGrid
  └── TemplateCard (ProjectCard 재사용)

LibraryGrid
  └── CreationCard (CreationCard × N, grid 3-col)

PortfolioView
  ├── ProfileCard
  ├── PortfolioTabs
  └── PortfolioGrid (CreationCard × N)

GeneratorView
  ├── DSLForm
  │   ├── SubjectSection
  │   ├── StyleSection
  │   ├── ... (10 sections)
  │   └── ReferenceSection (image upload)
  ├── FinalOutput
  ├── SaveStatus
  └── AIGenerateButton

CreationForm (/capture)
  ├── FileUpload (drag-drop)
  ├── MetaForm (title, tags, etc)
  └── SubmitButton

PromptCard
  ├── Image
  ├── Title
  ├── BadgeTrio (Featured, Language, Raycast)
  └── StarButton (favorite)

PromptDetail
  ├── PromptText (좌측)
  ├── VariableForm (우측)
  ├── PromptPreview (실시간 미리보기)
  └── CopyButton (3-stage fallback)
```

---

## 8. 빌드·테스트 흐름

```
개발:
  npm run dev → Turbopack :3001

테스트:
  npm test → Vitest watch
  npm run test:ci → 138 passing

Lint:
  npm run lint → ESLint (TypeScript-ESLint)

프롬프트 인덱스 (수동):
  npm run build:prompts → FlexSearch 생성 → public/prompt-index.json

빌드:
  npm run build → Next.js static export (SSG 20 routes + CSR 나머지)
  npm start → Node server

배포:
  Vercel (또는 자체 호스팅)
```

---

## 9. 캐시·성능 최적화

| 항목 | 전략 | 효과 |
|---|---|---|
| FlexSearch 인덱스 | 빌드 타임 생성 + 캐시 (public/) | 100ms 이내 검색 |
| 프롬프트 데이터 | SSG (20 routes) + ISR 0s | 갤러리 캐시 무한 |
| 이미지 | next/image (AVIF/WebP) + sizes | LCP < 2.5s |
| localStorage | 스냅샷 메모이제이션 | 무한 렌더 방지 |
| 컴포넌트 | React.memo (큰 그리드 컴포넌트) | 불필요한 리렌더 방지 |

---

**Last Updated**: 2026-04-25  
**Audience**: 개발자, 기여자  
**Related**: product.md, tech.md
