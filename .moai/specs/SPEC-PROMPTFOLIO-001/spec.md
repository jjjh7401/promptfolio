---
id: SPEC-PROMPTFOLIO-001
version: 0.1.0
status: draft
created: 2026-04-24
updated: 2026-04-24
author: jaihyun
priority: High
issue_number: null
---

# SPEC-PROMPTFOLIO-001 — Promptfolio 프롬프트 큐레이션·편집기 웹앱

> 제품명 `Promptfolio` 는 가칭입니다. 최종 명칭은 사용자 확정 전까지 코드·문서에서 작업 식별자로만 사용하며, 브랜딩 확정 후 일괄 치환합니다.

## HISTORY

- 2026-04-25 (post-Pencil expansion): SPEC 범위 외 6개 Pencil 화면(S0~S4, S6) 코드 반영 완료. 도메인 1~7 외에 프로젝트 관리(/projects)·템플릿(/templates)·라이브러리 피드(/library)·포트폴리오(/portfolio)·DSL 에디터(/generator)·공유 캡처(/capture)가 추가됨. 데이터 영속은 localStorage 기반 LocalCollection<T> 패턴(projectsStore, templatesStore, creationsStore). 본 SPEC의 Phase 1 도메인은 갤러리→/library, 컬렉션→/portfolio/me로 307 리다이렉트되며, EARS 요구사항은 그대로 유효. 후속 SPEC(SPEC-PROMPTFOLIO-GEN-001 가칭)에서 Generator/Capture/Library 소셜 기능을 정식 명세로 승격할 예정.
- 2026-04-24 (v0.1.0): 초안 생성. 연구 자료(research.md), 브랜드 문서 3종, 사용자 비전 확정 내용을 기반으로 7개 기능 도메인을 정의했습니다. Phase 1 범위는 도메인 1·2·3·7 과 도메인 4 최소 기능으로 제한합니다.

---

## 1. Context (배경)

### 1.1 출발점

본 제품은 GPT-Image 2 를 중심으로 한 프롬프트 큐레이션·편집·공유 오픈소스 웹앱입니다. 출발점은 다음 세 자료입니다.

- 경쟁·기준 분석: `.moai/design/research.md` (awesome-gpt-image-2 레포 + youmind.com 갤러리)
- 브랜드 보이스: `.moai/project/brand/brand-voice.md` (친절하고 명료한 조력자 톤)
- 타깃 페르소나: `.moai/project/brand/target-audience.md` (크리에이터 지민 · 팀 리드 현우)
- 비주얼 아이덴티티: `.moai/project/brand/visual-identity.md` (Pretendard + Tailwind + shadcn/ui)

### 1.2 시장 포지셔닝

`research.md:215-227` 차별화 여백 표에서 youmind.com 이 제공하지 않는 3개 축을 취사선택합니다.

1. 개인 프롬프트 컬렉션 (로컬 우선)
2. 팀 협업 공유 (경량 링크 기반)
3. 버전 히스토리 (클라이언트 diff)

이미지 생성 API 연동·결제·관리자 CMS 는 범위 밖으로 둡니다 (§7 참조).

### 1.3 근본 철학

- **뷰어 + 편집기 중심**: 사용자는 완성된 프롬프트를 복사해 외부 도구(ChatGPT, Raycast, Python SDK 등)에 붙여넣어 실행합니다. 본 앱은 프롬프트를 "고르고 · 편집하고 · 저장하는" 단계에 집중합니다.
- **No 계정 필수 · No 결제**: 첫 방문자는 즉시 갤러리를 탐색·복사할 수 있어야 합니다. 로그인은 Phase 2 의 선택 기능입니다.
- **쉽고 편하게**: 페르소나 "지민"의 언어로 말합니다 (`target-audience.md:52-63`). "프롬프트 엔지니어"·"혁신"·"파워풀한" 같은 단어는 사용하지 않습니다 (`brand-voice.md:28-36`).

---

## 2. User Stories

### 2.1 Primary Persona — 크리에이터 지민

- **US-JIMIN-01 (갤러리 둘러보기)**: 지민은 첫 방문 시 로그인 없이 갤러리 페이지에 진입해 Masonry 그리드로 큐레이션된 프롬프트들을 스크롤하며 원하는 스타일을 고르고 싶어합니다.
- **US-JIMIN-02 (카테고리 필터)**: 지민은 "Profile/Avatar"처럼 Use Case 카테고리를 클릭해 해당 분류의 프롬프트만 모아볼 수 있어야 합니다.
- **US-JIMIN-03 (프롬프트 복사)**: 지민은 프롬프트 상세 페이지에서 변수를 몇 개 바꾼 뒤 "복사" 버튼 한 번으로 최종 프롬프트를 클립보드에 복사해 ChatGPT 에 붙여넣고 싶어합니다.
- **US-JIMIN-04 (개인 즐겨찾기)**: 지민은 마음에 드는 프롬프트를 "내 컬렉션"에 별표로 저장해두고 다음 방문 시 다시 찾을 수 있어야 합니다. 계정 없이도 동작해야 합니다.
- **US-JIMIN-05 (한국어 UI)**: 지민은 전체 UI 가 한국어로 표시되길 원하며, 언어 드롭다운으로 영어 UI 로 전환할 수도 있어야 합니다.

### 2.2 Secondary Persona — 팀 리드 현우

- **US-HYUNWOO-01 (경량 공유)**: 현우는 팀원 대상으로 자신이 편집한 프롬프트 변수값까지 포함한 짧은 링크를 만들어 Slack 에 붙여넣고 싶어합니다.
- **US-HYUNWOO-02 (링크 수신자 경험)**: 현우가 공유한 링크를 받은 팀원은 회원가입 없이 링크 클릭만으로 읽기 전용 상세 화면을 바로 볼 수 있어야 합니다.
- **US-HYUNWOO-03 (버전 이력)**: 현우는 본인이 편집해온 프롬프트의 변경 이력을 타임라인으로 보고, 이전 버전과의 diff 를 확인하며 원하는 시점으로 되돌릴 수 있어야 합니다.
- **US-HYUNWOO-04 (검색으로 빠른 호출)**: 현우는 ⌘K 단축키로 전역 검색을 열어 제목·설명·본문을 풀텍스트로 검색해 원하는 프롬프트로 바로 이동하고 싶어합니다.

---

## 3. Functional Requirements (EARS)

EARS 키워드(WHEN / WHILE / WHERE / IF / THEN / SHALL)는 영어 원문을 유지하고, 대상·조건·응답부는 한국어로 기술합니다.

### 3.1 Domain 1 — Prompt Gallery & Browse (Phase 1)

- **REQ-GALLERY-01**: The system SHALL 갤러리 페이지(`/[locale]/gallery`)를 로그인 없이 공개 접근으로 제공한다.
- **REQ-GALLERY-02**: The system SHALL 프롬프트 카드를 Masonry 그리드(이미지 비율 유지, 리플로우)로 배치한다.
- **REQ-GALLERY-03**: WHEN 사용자가 갤러리에 진입, THEN the system SHALL 첫 뷰포트에 최소 12개 카드를 1.5초 이내에 렌더링하며 스크롤 시 추가 카드를 지연 로딩한다.
- **REQ-GALLERY-04**: WHERE 프롬프트의 `featured` 플래그가 true 인 경우, the system SHALL 카드 상단에 Featured 뱃지를 앰버(`#F59E0B`) 색으로 표시한다.
- **REQ-GALLERY-05**: WHERE 프롬프트 본문에 `{argument` 문자열이 포함된 경우, the system SHALL Raycast Friendly 뱃지를 자동 부여한다.
- **REQ-GALLERY-06**: The system SHALL 각 카드에 Language 뱃지(예: Language-ko, Language-en)를 `prompt.language` 기준으로 항상 표시한다.
- **REQ-GALLERY-07**: IF 사용자가 `prefers-reduced-motion` 을 활성화, THEN the system SHALL Masonry 리플로우 애니메이션을 비활성화한다.

### 3.2 Domain 2 — Full-text Search & Filters (Phase 1)

- **REQ-SEARCH-01**: The system SHALL 전역 검색 컴포넌트(⌘K / Ctrl+K)를 모든 페이지에서 호출 가능하게 제공한다.
- **REQ-SEARCH-02**: WHEN 사용자가 검색어를 입력, THEN the system SHALL 클라이언트 측 인덱스에서 제목·설명·본문을 풀텍스트 매칭하여 200ms 이내에 결과 리스트를 갱신한다.
- **REQ-SEARCH-03**: The system SHALL 카테고리 3축(Use Case · Style · Subject)을 독립된 다중 선택 필터로 제공하며 URL 쿼리에 상태를 직렬화한다 (예: `?use_cases=profile-avatar&styles=photography,illustration`).
- **REQ-SEARCH-04**: WHILE 둘 이상의 카테고리가 선택된 상태, the system SHALL 각 축 내부는 OR, 축 간은 AND 로 결합한다.
- **REQ-SEARCH-05**: The system SHALL 언어 필터(ko / en) 드롭다운을 제공하고 기본값은 현재 UI 로케일과 일치시킨다.
- **REQ-SEARCH-06**: IF 검색 결과가 없음, THEN the system SHALL "조건에 맞는 프롬프트가 아직 없어요" 빈 상태 UI 와 필터 초기화 버튼을 표시한다.
- **REQ-SEARCH-07**: The system SHALL 필터 URL 을 직접 공유해도 동일한 결과가 재현되도록 SSR/CSR 양쪽에서 쿼리 파라미터를 해석한다.

### 3.3 Domain 3 — Prompt Detail & Variable Editor (Phase 1)

- **REQ-EDITOR-01**: The system SHALL 프롬프트 상세 페이지(`/[locale]/p/[slug]`)에 원본 본문과 변수 입력 폼을 병렬 배치한다.
- **REQ-EDITOR-02**: WHEN 상세 페이지 렌더, THEN the system SHALL 본문에서 `{argument name="X" default="Y"}` 패턴을 파싱해 각 변수에 대한 입력 필드를 자동 생성하고 `default` 값을 초기값으로 사용한다.
- **REQ-EDITOR-03**: WHILE 사용자가 변수 입력값을 편집, the system SHALL 미리보기 영역의 완성된 프롬프트 본문을 150ms 이내에 실시간으로 갱신한다.
- **REQ-EDITOR-04**: WHEN 사용자가 "복사" 버튼을 클릭, THEN the system SHALL 치환 완료된 최종 본문을 클립보드에 기록하고 "복사 완료" 토스트를 1.5초 간 표시한다.
- **REQ-EDITOR-05**: IF `navigator.clipboard` API 가 사용 불가, THEN the system SHALL 레거시 fallback(`document.execCommand('copy')` 또는 수동 선택 안내)으로 전환한다.
- **REQ-EDITOR-06**: WHERE 변수에 `default` 값이 없는 경우, the system SHALL 입력 필드에 placeholder 로 변수명을 표기하고 빈 값 저장 시 치환을 공백으로 처리하지 않고 원문 토큰을 유지한다.
- **REQ-EDITOR-07**: The system SHALL 최종 완성본 미리보기를 JetBrains Mono 코드 폰트로 렌더링하며 원본 대비 변경된 변수 영역을 인디고(`#6366F1`) 배경 인라인 칩으로 하이라이트한다.

### 3.4 Domain 4 — My Collection (Phase 1 최소 · Phase 2 확장)

- **REQ-COLLECT-01**: The system SHALL 로그인 없이 "내 컬렉션"(`/[locale]/collection`)에 즐겨찾기를 저장할 수 있도록 IndexedDB(우선) 또는 localStorage(fallback)에 저장한다.
- **REQ-COLLECT-02**: WHEN 사용자가 프롬프트 카드 또는 상세의 별표 아이콘을 클릭, THEN the system SHALL 해당 프롬프트 ID 와 현재 편집 중인 변수값 스냅샷을 로컬 저장소에 즉시 저장한다.
- **REQ-COLLECT-03**: The system SHALL 컬렉션 페이지에서 저장된 프롬프트를 폴더 단위로 그룹화하며 기본 폴더("기본")를 항상 제공한다. (Phase 1: 폴더 1개 고정 · Phase 2: 사용자 정의 폴더)
- **REQ-COLLECT-04**: IF 동일 프롬프트가 이미 컬렉션에 존재, THEN the system SHALL 중복 저장 대신 저장된 스냅샷을 갱신한다.
- **REQ-COLLECT-05**: The system SHALL 프롬프트별 개인 메모 필드(최대 500자)를 제공한다. (Phase 2)
- **REQ-COLLECT-06**: WHEN 사용자가 브라우저 저장소를 초기화, THEN the system SHALL 다음 진입 시 빈 컬렉션 상태를 안내하고 JSON 내보내기/가져오기 옵션을 안내 문구로 제시한다. (Phase 2)

### 3.5 Domain 5 — Version History (Phase 2)

- **REQ-VERSION-01**: WHEN 사용자가 저장된 프롬프트의 변수값을 수정하고 명시적 저장 액션을 수행, THEN the system SHALL 새 버전 엔트리를 로컬 저장소에 append 한다.
- **REQ-VERSION-02**: The system SHALL 각 버전에 자동 생성된 타임스탬프(ISO 8601)와 선택적 변경 메모(최대 200자)를 기록한다.
- **REQ-VERSION-03**: The system SHALL 이전 버전과 현재 버전의 본문 및 변수값 diff 를 line-level 색상(added/removed/unchanged)으로 렌더링한다.
- **REQ-VERSION-04**: WHEN 사용자가 "이 버전으로 되돌리기"를 클릭, THEN the system SHALL 선택 버전의 변수값을 현재 편집기에 로드하되 기존 최신 버전은 삭제하지 않고 유지한다.
- **REQ-VERSION-05**: WHERE 로컬 저장소 용량 한계(기본 5MB 초과)에 접근, the system SHALL 가장 오래된 버전을 아카이브 경고와 함께 사용자에게 안내한다.

### 3.6 Domain 6 — Team Share (Phase 2)

- **REQ-SHARE-01**: WHEN 사용자가 상세 페이지에서 "공유 링크 만들기"를 클릭, THEN the system SHALL 프롬프트 slug 와 현재 변수값 스냅샷을 URL 안전 Base64 로 인코딩해 짧은 링크(`/[locale]/share/[token]`)를 생성한다.
- **REQ-SHARE-02**: The system SHALL 공유 링크 생성 시 백엔드 서버 호출 없이 클라이언트에서 토큰을 완전히 생성해 URL 에 직접 포함한다.
- **REQ-SHARE-03**: WHEN 비로그인 방문자가 공유 링크를 연다, THEN the system SHALL 토큰을 해독해 읽기 전용 상세 화면을 렌더링하며 편집 시도를 시도하면 "이 복사본을 내 컬렉션에 담기" 액션을 제안한다.
- **REQ-SHARE-04**: IF 토큰이 손상되거나 해독 실패, THEN the system SHALL "공유 링크가 유효하지 않습니다" 에러 화면과 갤러리 진입 CTA 를 표시한다.
- **REQ-SHARE-05**: The system SHALL 공유 링크 생성 시 클립보드 복사 + 토스트 "공유 링크가 복사되었습니다" 로 즉시 피드백한다.
- **REQ-SHARE-06**: The system SHALL 실시간 동시 편집이나 서버 저장을 제공하지 않는다 (§7 Out of Scope 재확인).

### 3.7 Domain 7 — i18n (ko/en, Phase 1)

- **REQ-I18N-01**: The system SHALL 모든 라우트에 로케일 prefix(`/ko/...` · `/en/...`)를 강제하고 루트 접근 시 브라우저 `Accept-Language` 헤더를 기준으로 redirect 한다.
- **REQ-I18N-02**: The system SHALL `next-intl` 기반 메시지 카탈로그로 UI 문자열을 관리하며 지원 로케일은 `ko` 와 `en` 으로 고정한다.
- **REQ-I18N-03**: WHERE 프롬프트 메타데이터(`description`, 카테고리 라벨)가 현재 로케일 번역을 가진 경우, the system SHALL 번역본을 우선 표시하고 없을 시 영문 원문을 fallback 으로 표시한다.
- **REQ-I18N-04**: The system SHALL 프롬프트 본문(`content`)은 원문을 유지하며 번역하지 않는다. (이미지 생성용 실행 프롬프트는 원본 무결성이 중요)
- **REQ-I18N-05**: WHEN 사용자가 언어 드롭다운에서 언어를 변경, THEN the system SHALL 현재 경로의 로케일 세그먼트만 교체해 같은 페이지를 유지하며 이동한다.
- **REQ-I18N-06**: The system SHALL HTML `<html lang>` 속성을 현재 로케일과 동기화하며 `hreflang` 대체 링크 태그를 헤드에 추가한다.

---

## 4. Non-Functional Requirements

### 4.1 Performance

- **NFR-PERF-01**: The system SHALL 갤러리 페이지의 LCP(Largest Contentful Paint)가 4G 모바일 기준 2.5초 이내에 발생하도록 한다.
- **NFR-PERF-02**: The system SHALL 각 라우트의 초기 JS 번들 크기를 gzip 기준 300KB 이하로 유지한다.
- **NFR-PERF-03**: The system SHALL 이미지를 Next.js `next/image` 로 서빙하며 AVIF → WebP → JPEG fallback 과 sizes 속성을 적용한다.

### 4.2 Accessibility

- **NFR-A11Y-01**: The system SHALL WCAG 2.1 AA 기준(텍스트 대비비 4.5:1 이상) 을 모든 라이트/다크 조합에서 충족한다.
- **NFR-A11Y-02**: The system SHALL 전역 키보드 내비게이션(Tab 순회, ⌘K 검색, Esc 닫기)을 제공한다.
- **NFR-A11Y-03**: The system SHALL 프롬프트 이미지 `alt` 를 `prompt.description` 로 기본 채우고 공백일 경우 "프롬프트 예제 이미지"를 fallback 으로 사용한다.

### 4.3 SEO

- **NFR-SEO-01**: The system SHALL 프롬프트 상세 페이지를 SSG(또는 ISR)로 생성해 크롤러 접근을 보장한다.
- **NFR-SEO-02**: The system SHALL 각 페이지에 Open Graph · Twitter Card 메타와 로케일별 `hreflang` 을 포함한다.
- **NFR-SEO-03**: The system SHALL `sitemap.xml` 과 `robots.txt` 를 자동 생성하며 ko/en 양쪽 경로를 포함한다.

### 4.4 Offline / Progressive

- **NFR-OFFLINE-01**: The system SHALL 갤러리 페이지와 상세 페이지 HTML·JS·이미지를 Service Worker 로 precache 해 오프라인 재방문 시에도 이전에 방문한 프롬프트를 읽을 수 있도록 한다.
- **NFR-OFFLINE-02**: WHILE 오프라인 상태, the system SHALL 상단에 "오프라인 모드 — 최근 본 프롬프트만 표시됩니다" 배너를 표시한다.

### 4.5 Security / Privacy

- **NFR-SEC-01**: The system SHALL 외부 네트워크 호출(OpenAI 등 생성 API) 을 수행하지 않으며 사용자의 API 키·결제 정보를 수집하지 않는다.
- **NFR-SEC-02**: The system SHALL 로컬 저장소 데이터를 평문 JSON 으로 저장하되 공유 링크 토큰에는 민감 정보(이메일·개인 식별자)를 포함하지 않는다.

### 4.6 Compatibility

- **NFR-COMPAT-01**: The system SHALL 최신 Chrome · Safari · Firefox · Edge(모두 최신 2개 메이저 버전)를 지원하고 IE11 은 지원하지 않는다.
- **NFR-COMPAT-02**: The system SHALL 모바일 Safari(iOS 16+)와 Chrome Android(8+) 에서 Masonry 레이아웃이 정상 렌더링되도록 한다.

---

## 5. 데이터 모델 (TypeScript Interface 초안)

`research.md §2.1` CMS Prompt 스키마를 최소한으로 축소해 클라이언트 전용 모델로 재설계합니다. 본 프로젝트는 백엔드 API 호출이 없으므로, 프롬프트 데이터는 빌드 타임 JSON(또는 MDX) 으로 번들에 포함됩니다.

```typescript
// src/types/prompt.ts

export interface Prompt {
  id: string;                      // slug — URL-safe, stable
  title: string;                   // max 80
  description: string;             // 카드·SEO 설명 (locale별 번역 가능)
  content: string;                 // Raycast {argument} 문법 포함 원문
  language: 'ko' | 'en';           // 프롬프트 최초 작성 언어
  featured: boolean;               // Featured 뱃지 트리거
  author?: { name: string; link?: string };
  sourceLink?: string;             // 원본 X/블로그
  sourceMedia: string[];           // 갤러리 이미지 URL 배열
  categories: {
    useCases: string[];            // PromptCategory.id 참조
    styles: string[];
    subjects: string[];
  };
  createdAt: string;               // ISO 8601
  needReferenceImages?: boolean;   // 참조 이미지 필요 플래그
}

export interface PromptCategory {
  id: string;                      // 'profile-avatar' | 'photography' 등
  axis: 'useCase' | 'style' | 'subject';
  label: Record<'ko' | 'en', string>;
  slug: string;                    // URL 쿼리용
}

// 로컬 전용 (IndexedDB)
export interface UserCollection {
  id: string;                      // uuid
  promptId: string;                // Prompt.id 참조
  folder: string;                  // 기본값 'default'
  note?: string;                   // Phase 2
  variableSnapshot: Record<string, string>;  // 현재 변수값
  starredAt: string;               // ISO 8601
  lastEditedAt: string;            // ISO 8601
}

export interface PromptVersion {   // Phase 2
  id: string;
  promptId: string;
  variableSnapshot: Record<string, string>;
  changeNote?: string;             // max 200
  createdAt: string;
}

// 공유 링크 — URL 토큰에 직접 인코딩되는 JSON
export interface ShareLinkPayload {
  v: 1;                            // 스키마 버전
  slug: string;                    // Prompt.id
  args: Record<string, string>;    // 변수 스냅샷
  ts: number;                      // Unix epoch
}
```

데이터 소스 규칙:

- `Prompt`, `PromptCategory` 는 `content/prompts/*.json` 파일로 저장소에 커밋합니다 (오픈소스 기여 워크플로우).
- `UserCollection`, `PromptVersion` 은 **반드시 로컬 저장소에만** 존재하며 서버 전송하지 않습니다.
- `ShareLinkPayload` 는 URL Base64 인코딩으로 완전 무상태로 전달됩니다.

---

## 6. 라우트 맵

| 경로 | 역할 | 렌더 전략 | Phase |
|---|---|---|---|
| `/` → `/{locale}` redirect | 루트 — 브라우저 언어 감지 | Edge redirect | 1 |
| `/[locale]/` | 홈(Hero + 인기 프롬프트) | SSG | 1 |
| `/[locale]/gallery` | Masonry 갤러리 + 필터 | SSG + 클라이언트 필터 | 1 |
| `/[locale]/p/[slug]` | 프롬프트 상세 + 변수 에디터 | SSG | 1 |
| `/[locale]/collection` | 내 컬렉션(로컬 전용) | CSR | 1 (최소) / 2 (확장) |
| `/[locale]/share/[token]` | 공유 링크 뷰어(읽기 전용) | CSR | 2 |
| `/[locale]/about` | 프로젝트 소개·기여 방법 | SSG | 1 |

---

## 7. Exclusions (What NOT to Build)

다음 항목은 본 SPEC 범위에서 **명시적으로 제외**합니다. 이후 별도 SPEC 으로 승격이 필요하면 새 SPEC-ID 를 할당합니다.

- **E-01 · 이미지 생성 API 호출**: OpenAI gpt-image-2 등 외부 생성 API 를 호출하지 않습니다. 결과 이미지는 기여자가 사전 생성해 업로드한 샘플만 표시합니다.
- **E-02 · API 키 입력·결제**: 사용자로부터 API 키·신용카드·구독 정보를 받지 않으며 결제 플로우를 제공하지 않습니다.
- **E-03 · 16개 다국어**: `research.md §5.1` 의 16개 언어 지원은 범위 밖입니다. Phase 1 은 ko/en 2개로 고정합니다.
- **E-04 · 관리자 CMS / Payload 내장**: Phase 1 에서는 콘텐츠가 Git 저장소 JSON 으로 관리됩니다. 헤드리스 CMS 내장은 별도 SPEC 에서 다룹니다.
- **E-05 · 실시간 팀 협업**: Yjs · CRDT · WebSocket 기반 동시 편집은 제공하지 않습니다. 공유는 URL 토큰 기반 단방향 스냅샷입니다.
- **E-06 · 서버측 사용자 계정·로그인**: NextAuth/Clerk 같은 인증 플로우는 Phase 2 로 유보되며 Phase 1 은 완전 익명 로컬 저장만 지원합니다.
- **E-07 · 벡터 검색 / 유사 프롬프트 추천**: pgvector · 임베딩 기반 추천은 범위 밖입니다.
- **E-08 · 프롬프트 마켓플레이스·평점**: 상업적 거래·리뷰 기능은 제공하지 않습니다.
- **E-09 · 생성 결과 그리드 비교**: `research.md:222` 의 다변수 비교 UI 는 별도 SPEC 으로 분리합니다.

---

## 8. MVP vs Future (단계 구분)

### Phase 1 — MVP (본 SPEC 의 직접 구현 범위)

- 도메인 1 · Prompt Gallery & Browse (전체)
- 도메인 2 · Full-text Search & Filters (전체)
- 도메인 3 · Prompt Detail & Variable Editor (전체)
- 도메인 4 · My Collection (최소 기능: 별표 저장 + 기본 폴더 + 변수 스냅샷)
- 도메인 7 · i18n (ko/en)

### Phase 2 — 후속 확장 (본 SPEC 에서 acceptance 로만 남고 구현은 별도 PR)

- 도메인 4 · My Collection 확장: 사용자 정의 폴더, 메모, JSON 내보내기/가져오기
- 도메인 5 · Version History: 로컬 버전 저장 + diff 뷰어 + 되돌리기
- 도메인 6 · Team Share: 토큰 기반 공유 링크 + 읽기 전용 뷰어
- (옵션) 로그인 기반 로컬 컬렉션 → 서버 동기화 (별도 SPEC 요구)

---

## 9. Open Questions

- **OQ-01 (제품명)**: `Promptfolio` 가칭의 최종 확정. 상표 검색 완료 후 결정합니다.
- **OQ-02 (초기 콘텐츠 규모)**: MVP 런칭 시 큐레이션된 프롬프트 수. 기준선 50개 / 이상적 200개 — 사용자 확인 필요.
- **OQ-03 (검색 엔진 전환 시점)**: 클라이언트 인덱스(FlexSearch / MiniSearch 등) 에서 Meilisearch 로 전환하는 프롬프트 개수 기준값. 초안: 500개 초과 시 Meilisearch 검토.
- **OQ-04 (Service Worker 라이브러리)**: `next-pwa` 유지 vs Workbox 직접 구성. Next.js 16 App Router 호환성 확인 필요.

---

## 10. 참고 링크

- 경쟁 분석: `/Users/studiox/Desktop/ClaudeCode/Codex-Image/.moai/design/research.md`
- 브랜드 보이스: `/Users/studiox/Desktop/ClaudeCode/Codex-Image/.moai/project/brand/brand-voice.md`
- 타깃 페르소나: `/Users/studiox/Desktop/ClaudeCode/Codex-Image/.moai/project/brand/target-audience.md`
- 비주얼 아이덴티티: `/Users/studiox/Desktop/ClaudeCode/Codex-Image/.moai/project/brand/visual-identity.md`
- EARS 참조 규칙: `.claude/skills/moai-workflow-spec/SKILL.md`
