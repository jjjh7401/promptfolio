---
id: SPEC-PROMPTFOLIO-001
artifact: acceptance
version: 0.1.0
status: draft
created: 2026-04-24
updated: 2026-04-24
---

# SPEC-PROMPTFOLIO-001 — Acceptance Criteria

> 각 시나리오는 Given-When-Then 형식으로 작성합니다. 모든 시나리오는 **관찰 가능한 산출물**(UI 상태, 파일, 콘솔, 네트워크 로그 등)로 검증 가능해야 합니다.

## 1. Definition of Done (전체)

- [ ] spec.md 의 Phase 1 도메인(1, 2, 3, 7 + 4 최소) 모든 EARS 요구사항이 이 문서의 Given-When-Then 시나리오로 커버됨
- [ ] 자동화된 테스트(유닛 + 통합 + E2E)가 CI 에서 통과
- [ ] Lighthouse Performance ≥ 90, Accessibility ≥ 95, LCP < 2.5s (모바일 4G)
- [ ] 각 라우트 번들 gzip ≤ 300KB
- [ ] 키보드 전용 내비게이션으로 갤러리→상세→복사 전 과정 완료 가능
- [ ] ko 와 en 로케일 각각 수동 smoke test 통과
- [ ] 오픈소스 공개 준비 완료(LICENSE, CONTRIBUTING.md, README ko/en)

---

## 2. Domain 1 — Prompt Gallery & Browse

### AC-GALLERY-01 · 첫 방문자 익명 접근

- **Given** 사용자가 브라우저 시크릿 창을 사용해 `https://{host}/` 에 접속한다
- **When** 브라우저 `Accept-Language` 가 `ko-KR` 인 경우
- **Then** `/ko/` 로 308/307 redirect 되고, 로그인 요구 없이 홈이 렌더링되며, 네트워크 탭에 인증 관련 요청이 없다

### AC-GALLERY-02 · Masonry 그리드 초기 렌더

- **Given** 갤러리 페이지(`/ko/gallery`)에 최소 30개 프롬프트가 인덱스되어 있다
- **When** 사용자가 페이지를 로드한다 (Throttling: Fast 3G)
- **Then** 첫 뷰포트에 ≥ 12개 카드가 Masonry 레이아웃으로 렌더링되고, LCP < 2.5s, 카드 이미지는 종횡비가 유지된 채 리플로우 없이 표시된다

### AC-GALLERY-03 · 뱃지 3종 자동 부여

- **Given** 프롬프트 A(`featured: true`, `language: "ko"`, 본문에 `{argument` 포함), 프롬프트 B(`featured: false`, `language: "en"`, 본문에 `{argument` 미포함)
- **When** 갤러리에서 두 카드를 관찰한다
- **Then** A 카드는 `Featured`, `Language-ko`, `Raycast Friendly` 세 뱃지를 모두 표시하고, B 카드는 `Language-en` 뱃지만 표시한다

### AC-GALLERY-04 · Reduced Motion 존중

- **Given** OS 에서 "애니메이션 줄이기"가 활성화됨
- **When** 갤러리 페이지에서 필터를 변경해 카드가 재배치된다
- **Then** Masonry 리플로우 transition(transform/opacity)이 발생하지 않고 즉시 최종 위치로 점프한다

### Edge Cases — Gallery

- 프롬프트 인덱스가 0건일 때 빈 상태 UI + "프롬프트 기여 방법 보기" 링크 표시
- 이미지 로드 실패 시 placeholder(neutral-200 배경 + lucide `ImageOff` 아이콘)
- 매우 세로가 긴 이미지(1:3 이상)에서 카드 높이 상한 + `object-cover`

---

## 3. Domain 2 — Full-text Search & Filters

### AC-SEARCH-01 · ⌘K 글로벌 단축키

- **Given** 사용자가 갤러리/상세/홈 어느 페이지든 포커스를 가지고 있다
- **When** `⌘K`(macOS) 또는 `Ctrl+K`(다른 OS)를 누른다
- **Then** Command Palette 모달이 300ms 이내 열리고 검색 입력에 포커스가 이동한다

### AC-SEARCH-02 · 풀텍스트 검색

- **Given** 제목에 "포스터", 본문에 "cinematic light" 를 포함한 프롬프트 X 가 존재한다
- **When** 사용자가 검색창에 "cinematic" 입력
- **Then** 200ms 이내 결과 리스트에 X 가 포함되며, 매칭된 단어가 하이라이트 처리된다

### AC-SEARCH-03 · 카테고리 다중 필터

- **Given** 갤러리에 Use Case=profile-avatar & Style=photography 프롬프트 P1, Use Case=infographic & Style=illustration 프롬프트 P2 가 존재한다
- **When** 사용자가 Use Case 필터에서 `profile-avatar` 를, Style 필터에서 `photography`, `illustration` 을 선택한다
- **Then** 결과는 `(profile-avatar) AND (photography OR illustration)` 로 해석되어 P1 만 표시되고, URL 이 `?use_cases=profile-avatar&styles=photography,illustration` 로 업데이트된다

### AC-SEARCH-04 · URL 공유 재현성

- **Given** 사용자 A 가 필터가 적용된 URL `https://{host}/ko/gallery?use_cases=profile-avatar&styles=photography` 을 복사했다
- **When** 사용자 B 가 해당 URL 을 새 시크릿 창에서 연다
- **Then** 필터 칩이 동일하게 활성화되고 결과 카드도 A 와 동일하게 표시된다 (SSR 또는 CSR 재현 모두 허용)

### AC-SEARCH-05 · 빈 결과 상태

- **Given** 검색어 "zzzzzz" 와 일치하는 프롬프트가 없음
- **When** 사용자가 검색어를 입력한다
- **Then** "조건에 맞는 프롬프트가 아직 없어요" 메시지와 "필터 초기화" 버튼이 표시되고, 버튼 클릭 시 모든 필터/검색어가 제거된다

### Edge Cases — Search

- 공백 다중 입력(예: `"   hello   "`)은 trim 후 검색
- 한글 초성 검색("ㅍㄹㅍ"→"프로필") 은 Phase 2 로 유보, 현재는 단순 부분 문자열 매칭
- 검색어가 SQL/정규식 특수문자 포함 시 sanitize 후 안전 처리

---

## 4. Domain 3 — Prompt Detail & Variable Editor

### AC-EDITOR-01 · 변수 자동 파싱

- **Given** 프롬프트 본문: `An illustration of {argument name="subject" default="a fox"} in {argument name="style" default="watercolor"} style.`
- **When** 사용자가 상세 페이지에 진입한다
- **Then** 폼에 `subject`(기본값 `a fox`), `style`(기본값 `watercolor`) 두 개의 입력 필드가 렌더링되고, 미리보기에는 기본값이 적용된 완성 프롬프트가 표시된다

### AC-EDITOR-02 · 실시간 미리보기

- **Given** AC-EDITOR-01 상태
- **When** 사용자가 `subject` 입력을 `a fox` → `a cat` 으로 수정한다 (타이핑)
- **Then** 150ms 이내에 미리보기가 `An illustration of a cat in watercolor style.` 로 갱신되고, 변경된 `a cat` 영역이 인디고 배경 인라인 칩으로 하이라이트된다

### AC-EDITOR-03 · 클립보드 복사

- **Given** 미리보기에 완성된 프롬프트가 표시됨
- **When** 사용자가 "복사" 버튼을 클릭한다
- **Then** `navigator.clipboard.readText()` 로 확인 시 미리보기 텍스트와 정확히 일치하고, "복사 완료" 토스트가 1.5초간 화면 상단에 표시된다

### AC-EDITOR-04 · Clipboard API 미지원 폴백

- **Given** `navigator.clipboard` 가 `undefined` 인 환경(E2E에서 mock)
- **When** 사용자가 복사 버튼을 클릭한다
- **Then** `document.execCommand('copy')` 레거시 경로가 호출되고, 실패 시 "텍스트를 수동으로 선택해 복사하세요" 안내 배너가 미리보기 상단에 나타난다

### AC-EDITOR-05 · 빈 입력 시 원문 토큰 유지

- **Given** 변수 `city` 는 `default` 없음, 사용자가 입력란을 비운 채로 유지
- **When** 미리보기를 관찰한다
- **Then** 미리보기에 치환된 빈 문자열이 아닌 원본 토큰 `{argument name="city"}` 이 그대로 유지되고, 복사 시 동일 토큰이 클립보드에 기록된다

### Edge Cases — Editor

- 같은 변수명이 본문에 여러 번 등장 → 단일 입력으로 묶고 모든 위치에 동시 치환
- 변수 기본값에 한국어·이모지·줄바꿈(`\n`) 포함 → 모두 정상 렌더
- 변수값에 HTML 태그 포함 → 미리보기에서 텍스트로만 렌더(escape), 복사 결과는 원문 그대로

---

## 5. Domain 4 — My Collection (Phase 1 최소)

### AC-COLLECT-01 · 익명 별표 저장

- **Given** 사용자가 로그인하지 않은 상태
- **When** 프롬프트 카드의 별표 아이콘을 클릭한다
- **Then** IndexedDB `promptfolio_collection` 스토어에 `{ promptId, folder: "default", variableSnapshot, starredAt }` 레코드가 즉시 기록되고, 별표가 채워진 상태로 전환된다

### AC-COLLECT-02 · 재방문 시 복원

- **Given** AC-COLLECT-01 이후 브라우저를 닫고 동일 브라우저에서 다시 연다 (시크릿 아님)
- **When** `/ko/collection` 에 진입한다
- **Then** 저장한 프롬프트가 리스트에 표시되고, 상세로 이동하면 저장 시점의 변수값 스냅샷이 폼에 자동 적용된다

### AC-COLLECT-03 · 중복 저장 방지

- **Given** 프롬프트 X 가 이미 컬렉션에 존재
- **When** 사용자가 동일 프롬프트의 별표를 다시 누른다 (해제가 아닌 재저장 플로우 — 상세에서 변수 변경 후 "컬렉션 업데이트" 액션)
- **Then** 새 레코드가 추가되지 않고 기존 레코드의 `variableSnapshot` 과 `lastEditedAt` 이 갱신된다

### AC-COLLECT-04 · IndexedDB 미지원 폴백

- **Given** 브라우저가 `indexedDB` 를 제공하지 않음 (E2E mock)
- **When** 사용자가 별표를 클릭한다
- **Then** localStorage 키 `promptfolio_collection_v1` 에 동일 스키마 JSON 이 저장되고, 최종 사용자 경험은 동일하다

### Edge Cases — Collection

- 저장소 용량 초과(5MB+) → 사용자에게 경고 토스트 + 가장 오래된 스냅샷 아카이브 제안
- 시크릿 창에서는 세션 종료 시 데이터 소실됨을 UI 툴팁으로 안내

---

## 6. Domain 7 — i18n (ko/en)

### AC-I18N-01 · 로케일 prefix 강제

- **Given** 서버가 실행 중
- **When** 사용자가 `/gallery` (prefix 없이) 를 요청한다
- **Then** 서버가 `Accept-Language` 를 읽어 `/ko/gallery` 또는 `/en/gallery` 로 308 redirect 한다

### AC-I18N-02 · 언어 전환 시 페이지 유지

- **Given** 사용자가 `/ko/p/cinematic-portrait` 에 있다
- **When** 드롭다운에서 영어를 선택한다
- **Then** URL 이 `/en/p/cinematic-portrait` 로 교체되고 페이지 내용(UI 문자열 + description)이 영어로 렌더되며, 프롬프트 본문(content)은 원본 유지된다

### AC-I18N-03 · 번역 누락 fallback

- **Given** 프롬프트 설명에 `ko` 번역이 없고 `en` 원문만 존재
- **When** 사용자가 `/ko/p/{slug}` 에 접근한다
- **Then** UI 문자열은 한국어로, 프롬프트 description 은 en 원문으로 표시되며, 콘솔에 개발 환경에서만 `missing translation` 경고가 출력된다

### AC-I18N-04 · `<html lang>` 동기화

- **Given** 어떤 로케일에서든
- **When** 페이지가 렌더된다
- **Then** `document.documentElement.lang` 은 현재 로케일과 일치하고, head 에 `<link rel="alternate" hreflang="ko" ... />`, `<link rel="alternate" hreflang="en" ... />` 가 포함된다

### Edge Cases — i18n

- 지원하지 않는 로케일(예: `/ja/gallery`) 요청 → 404 또는 기본 로케일로 redirect (선택: config)
- RTL 언어는 Phase 1 범위 밖 — en/ko 모두 LTR

---

## 7. Phase 2 — Version History (선행 정의)

### AC-VERSION-01 · 새 버전 기록

- **Given** 사용자가 컬렉션에 저장된 프롬프트의 변수값을 수정한다
- **When** "버전 저장" 버튼을 클릭한다
- **Then** IndexedDB `prompt_versions` 스토어에 새 엔트리(`id`, `promptId`, `variableSnapshot`, `createdAt`, 선택적 `changeNote`)가 추가되고 이전 최신 레코드는 보존된다

### AC-VERSION-02 · diff 렌더

- **Given** 동일 프롬프트의 버전 V1 과 V2 가 존재
- **When** "버전 비교" 뷰를 연다
- **Then** V1→V2 의 라인별 diff(추가=녹색, 삭제=적색, 동일=회색)가 좌우 분할 또는 인라인으로 렌더되고 변경된 토큰이 강조된다

### AC-VERSION-03 · 되돌리기

- **Given** 버전 V1 선택 상태
- **When** "이 버전으로 되돌리기" 클릭
- **Then** 현재 편집기 변수값이 V1 스냅샷으로 교체되고, V2 레코드는 삭제되지 않고 그대로 저장소에 남는다

---

## 8. Phase 2 — Team Share

### AC-SHARE-01 · 공유 링크 생성

- **Given** 사용자가 상세에서 변수 `subject=a cat`, `style=oil painting` 으로 편집한 상태
- **When** "공유 링크 만들기" 버튼 클릭
- **Then** URL `https://{host}/ko/share/{base64url}` 가 클립보드에 복사되고, "공유 링크가 복사되었습니다" 토스트가 표시된다

### AC-SHARE-02 · 링크 수신자 경험

- **Given** AC-SHARE-01 의 링크를 비로그인·다른 브라우저에서 연다
- **When** 페이지가 로드된다
- **Then** 회원가입 없이 읽기 전용 상세 화면이 표시되고, 변수 입력 폼은 disabled 상태로 `subject=a cat`, `style=oil painting` 이 미리 채워져 있으며, "이 복사본을 내 컬렉션에 담기" 버튼이 노출된다

### AC-SHARE-03 · 유효하지 않은 토큰

- **Given** 사용자가 임의로 변형한 URL `/ko/share/invalid-token-xyz` 에 접근
- **When** 페이지 로드
- **Then** "공유 링크가 유효하지 않습니다" 에러 화면 + 갤러리 이동 CTA 가 표시되고, 5xx 가 아닌 200 정상 응답으로 렌더된다

---

## 9. Non-Functional 검증

### AC-NFR-PERF-01 · LCP / 번들 크기

- **Given** 프로덕션 빌드
- **When** Lighthouse Mobile 측정
- **Then** LCP < 2.5s, CLS < 0.1, TBT < 200ms, 갤러리 라우트 JS gzip < 300KB

### AC-NFR-A11Y-01 · 키보드 전용 플로우

- **Given** 마우스 사용 없이 키보드만 사용
- **When** 홈 → ⌘K 검색 → 결과 선택 → 상세 진입 → 변수 수정 → 복사 버튼
- **Then** 전 과정 포커스가 시각적으로 추적 가능(focus ring) 하며, 모든 상호작용 요소에 도달할 수 있다

### AC-NFR-A11Y-02 · 대비비

- **Given** 모든 페이지의 라이트/다크 모드
- **When** axe-core 자동 스캔
- **Then** `color-contrast` 룰 위반 0건

### AC-NFR-OFFLINE-01 · 오프라인 재방문

- **Given** 사용자가 온라인 상태에서 갤러리와 프롬프트 A 상세를 방문
- **When** 네트워크를 오프라인으로 전환한 뒤 브라우저를 새로 고침
- **Then** 갤러리와 프롬프트 A 상세는 Service Worker precache 에서 로드되고, "오프라인 모드" 배너가 상단에 표시된다

---

## 10. 품질 게이트 요약

| 영역 | 기준 | 도구 |
|---|---|---|
| 타입 | `tsc --noEmit` 0 errors | TypeScript 5.x strict |
| Lint | 0 errors, 0 warnings | ESLint + `eslint-plugin-jsx-a11y` |
| 유닛 테스트 | 핵심 로직(parser, substitute, store) 라인 커버리지 ≥ 85% | Vitest |
| E2E | §2~§6 시나리오 자동화 | Playwright (ko + en 매트릭스) |
| 성능 | AC-NFR-PERF-01 통과 | Lighthouse CI |
| 접근성 | AC-NFR-A11Y-01/02 통과 | axe-core + 수동 키보드 테스트 |
| 보안 | `pnpm audit` 심각도 High 이상 0건 | pnpm audit |

---

_Last updated: 2026-04-24_
