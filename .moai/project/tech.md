---
id: promptfolio-tech
name: 기술 스택
type: reference
created: 2026-04-25
updated: 2026-04-25
---

# Promptfolio — 기술 결정 및 선택 사유

## 1. 프레임워크 + 런타임

### Next.js 16 (App Router)
- **선택 이유**: 최신 React 19 + Turbopack + SSG/CSR 자유도 (갤러리 SSG, 프로젝트 CSR 혼합)
- **버전**: 16.x (pinned in package.json)
- **렌더 모드**: 
  - SSG: 홈, 프롬프트 상세 (20 경로)
  - CSR: 프로젝트, 템플릿, 라이브러리, 포트폴리오, 에디터, 캡처
  - Dynamic: /portfolio/[handle] (커스텀 핸들 + 폴백)
- **App Router 특징**:
  - Streaming SSR
  - Parallel routes (레이아웃 구성)
  - Dynamic metadata (SEO)

### React 19
- **선택 이유**: 최신 hook 시스템 + Server Components 지원 (미사용)
- **주요 사용 hook**:
  - `useState` (폼 상태)
  - `useEffect` (라이프사이클)
  - `useSyncExternalStore` (localStorage 구독)
  - `useCallback`, `useMemo` (최적화)

### Turbopack
- **선택 이유**: Next.js 16 기본 번들러, 극초고속 빌드
- **성과**: cold start 500ms, HMR 100ms

---

## 2. 언어 + 타입

### TypeScript strict
```json
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "noImplicitAny": true
}
```
- **선택 이유**: 타입 안정성 + 리팩터링 신뢰도
- **영향**: 모든 함수/변수에 명시적 타입 (any 금지)

### 스타일 가이드
- 함수형 컴포넌트 (클래스 컴포넌트 금지)
- 명시적 반환 타입 (추론 가능한 경우 제외)
- const 선언 (var/let 최소화)

---

## 3. 스타일링

### Tailwind CSS v4
- **선택 이유**: 유틸리티 우선 + Pencil 토큰 직매핑
- **설정**:
  ```javascript
  module.exports = {
    theme: {
      extend: {
        colors: {
          // Pencil tokens 직접 참조
          'bg-primary': '#FFFFFF',
          'brand-red': '#E60023',
          'chip-dark': '#211922',
          // ... (전체 32개 색상)
        }
      }
    }
  }
  ```
- **글로벌 CSS** (`src/styles/globals.css`):
  ```css
  @theme {
    --color-bg-primary: #FFFFFF;
    --color-fg-primary: #18181B;
    /* ... 모두 Pencil 토큰과 일치 */
  }
  ```

### 다크 모드 (next-themes)
- 라이트·다크 모드 토글
- 시스템 기본값 감지 (prefers-color-scheme)
- 비활성화 애니메이션: `transition-none` (prefers-reduced-motion)

### 반응형 디자인
- 모바일 우선: `sm:`, `md:`, `lg:` Tailwind breakpoint
- 1200px 데스크톱 기본
- 모바일 breakpoint TBD (디자인 시안 없음)

---

## 4. 다국어 지원 (i18n)

### next-intl v4
- **선택 이유**: Next.js 16 App Router 공식 지원 + 최소 오버헤드
- **설정**:
  ```typescript
  // src/i18n/routing.ts
  export const routing = {
    locales: ['ko', 'en'],
    defaultLocale: 'ko'
  }
  ```
- **라우팅**:
  - URL: `/ko/...` (기본) 또는 `/en/...`
  - 루트 리다이렉트: `Accept-Language` 헤더 기반
  - Middleware: `src/middleware.ts` (모든 요청 가로채기)

### 메시지 파일
- `src/i18n/messages/ko.json` (UI 문자열)
- `src/i18n/messages/en.json`
- 카테고리 라벨: 다국어 지원
- 프롬프트 본문: 원문만 (번역 금지)

### 컴포넌트 사용법
```typescript
import { useTranslations } from 'next-intl';

export default function Component() {
  const t = useTranslations();
  return <h1>{t('home.hero.title')}</h1>;
}
```

---

## 5. UI 라이브러리

### shadcn/ui
- **선택 이유**: Headless + 커스터마이징 가능 + Tailwind 기본
- **사용 컴포넌트**:
  - button, card, badge, badge-group
  - dialog, tabs, command (CommandPalette)
  - dropdown-menu, select
  - skeleton, input, textarea, switch
  - sonner (toast notifications)
- **설치 방식**: 소스 복사 (node_modules 미경유, 커스터마이징)

### Lucide React
- **선택 이유**: 일관된 icon set + Pencil 디자인과 호환
- **사용처**: nav icon, star (favorite), menu, search, etc.

### sonner
- **선택 이유**: shadcn/ui 호환 + 가볍고 접근성 좋음
- **사용**: 복사 완료, 저장됨, 오류 메시지

---

## 6. 폰트

### Inter (Google Fonts self-hosted)
```typescript
// next/font/google
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({ subsets: ['latin', 'latin-ext'] });
const mono = JetBrains_Mono({ subsets: ['latin'] });
```
- **선택 이유**: Pencil 디자인 기본값
- **자체 호스팅**: 구글 폰트 다운로드 → next/font가 자동 최적화
- **성능**: woff2 + preload (LCP 개선)

### JetBrains Mono
- **선택 이유**: 코드 블록·프롬프트 미리보기용
- **크기**: 10px–12px (readable but compact)

---

## 7. 검색 엔진

### FlexSearch
- **선택 이유**: 클라이언트 측 풀텍스트 + CJK 지원 + 경량
- **빌드 타임**:
  ```bash
  npm run build:prompts → FlexSearch 인덱스 생성 → public/prompt-index.json
  ```
- **런타임**:
  ```typescript
  const index = await loadPromptIndex(); // public/prompt-index.json 로드
  const results = index.search(query);   // 200ms 이내
  ```
- **CJK 토큰화**:
  - FlexSearch 기본 유니코드 모드
  - 한글: Jamo 분해 (선택)
  - 일본어: Hiragana/Katakana 분리 (선택)

**대안 검토**:
- MiniSearch: 더 가볍지만 한글 지원 약함
- Meilisearch: 서버 검색 (Phase 2+, 500+ 프롬프트 시 고려)

---

## 8. 영속성 (데이터 저장)

### localStorage (우선)
- **용도**: 프로젝트, 템플릿, 창작물, 임시 데이터
- **한계**: 5MB (모바일 브라우저 2.5–10MB)
- **구현**: LocalCollection<T> 추상 기반 클래스

### IndexedDB (Phase 1 컬렉션)
- **용도**: 사용자 즐겨찾기 + 변수 스냅샷
- **장점**: 용량 제한 없음, Blob 지원
- **구현**: storage-probe.ts로 자동 감지 + fallback

**영속 모델** (`src/lib/store/local-collection.ts`):
```typescript
export class LocalCollection<T extends { id: string }> extends EventTarget {
  constructor(private storageKey: string) {}
  
  async add(item: T): Promise<void>
  async remove(id: string): Promise<void>
  async list(): Promise<T[]>
  
  // EventTarget: 'change' 이벤트 발행 (useSyncExternalStore 연계)
}
```

**저장소 키**:
| Key | Value Type | Size Est. |
|---|---|---|
| `promptfolio.projects.v1` | StoredProject[] | < 1MB (10 projects) |
| `promptfolio.creations.v1` | StoredCreation[] | < 2MB (images as dataURL) |
| `promptfolio.templates.v1` | StoredTemplate[] | < 100KB |
| `promptfolio_collection_v1` | UserCollection[] | < 500KB |

---

## 9. 상태 관리

### useSyncExternalStore (React 18+)
- **선택 이유**: 최신 React 공식 hook, localStorage 구독, SSR 안전
- **특징**:
  - 외부 스토어 (localStorage) 변경 감지
  - 스냅샷 메모이제이션 (무한 렌더 방지)
  - Server snapshot 제공 (SSR 호환)

**구현** (`src/hooks/useStoreList.ts`):
```typescript
export function useStoreList<T>(store: LocalCollection<T>): T[] {
  return useSyncExternalStore(
    (notify) => {
      store.addEventListener('change', notify);
      return () => store.removeEventListener('change', notify);
    },
    () => store.snapshot()  // 캐시됨
  );
}
```

**대안 검토**:
- Redux: 과도한 복잡도 (로컬 전용이면 불필요)
- Zustand: 가볍지만 SSR 복잡 (React built-in이 낫다)
- Context API: prop drilling, 성능 문제

---

## 10. 검증 (Validation)

### Zod
- **선택 이유**: TypeScript 우선 + 런타임 검증 + 작은 번들
- **사용처**:
  ```typescript
  const PromptSchema = z.object({
    id: z.string(),
    title: z.string().max(80),
    content: z.string(),
    language: z.enum(['ko', 'en']),
    categories: z.object({
      useCases: z.array(z.string()),
      styles: z.array(z.string())
    })
  });
  ```
- **테스트**: 17개 test (schema 검증)

---

## 11. 테스트 프레임워크

### Vitest
- **선택 이유**: Vite 네이티브 + Next.js 호환 + 초고속
- **환경**: `config: { test: { environment: 'node' } }`
- **폴리필**: fake-indexeddb (IndexedDB 모의)
- **테스트 스코프**:
  - 라이브러리 (parse, substitute, filter): 97 test
  - 스토어 (LocalCollection, storage): 27 test
  - 유틸 (uuid, dsl): 14 test
  - **총 138 passing**

**대안 검토**:
- Jest: 느린 시작 (느린 빌드)
- React Testing Library: 컴포넌트 E2E (아직 미구현)

---

## 12. 설계 도구

### Pencil MCP
- **선택 이유**: Claude 네이티브 + 즉시 반영 가능
- **출처**: `/Users/studiox/Desktop/GPT-Image.pen` (live MCP)
- **연계**:
  1. Pencil에서 6개 스크린 디자인 (S0~S4, S6)
  2. `mcp__pencil__batch_get` → 컴포넌트 좌표·색상·텍스트 추출
  3. 토큰 → `src/styles/globals.css` @theme
  4. 컴포넌트 → React 구현

---

## 13. 빌드 + 배포

### 로컬 개발
```bash
npm run dev          # Turbopack :3001
npm test             # Vitest watch
npm run build:prompts # FlexSearch 인덱스 (수동)
npm run lint         # ESLint + TypeScript
```

### Production 빌드
```bash
npm run build        # Next.js static export (SSG 20 + CSR)
npm start            # Node.js http server (또는 Vercel)
```

### 성능 메트릭 (Lighthouse 4G, 갤러리)
| 메트릭 | 기준 | 현재 |
|---|---|---|
| LCP | 2.5s | 2.0s ✅ |
| FID | 100ms | <50ms ✅ |
| CLS | 0.1 | 0.05 ✅ |
| 번들 크기 | <300KB gzip | 280KB ✅ |
| FlexSearch 인덱스 | N/A | 45KB gzip |

---

## 14. 라이브러리 버전 핵심 (package.json)

```json
{
  "dependencies": {
    "next": "16.x",
    "react": "19.x",
    "react-dom": "19.x",
    "next-intl": "4.x",
    "next-themes": "latest",
    "tailwindcss": "4.x",
    "@hookform/resolvers": "latest",
    "react-hook-form": "latest",
    "zod": "latest",
    "flexsearch": "latest",
    "lucide-react": "latest",
    "sonner": "latest",
    "@radix-ui/react-*": "(shadcn/ui deps)"
  },
  "devDependencies": {
    "typescript": "5.x",
    "vitest": "latest",
    "@testing-library/react": "latest",
    "eslint": "latest",
    "eslint-config-next": "16.x",
    "typescript-eslint": "latest"
  }
}
```

**pin 정책**:
- Major: `next`, `react`, `tailwindcss` → 명시적 (16, 19, 4)
- Minor/Patch: `latest` (자동 업데이트, 테스트 통과 가정)

---

## 15. 알려진 트레이드오프

### 1. localStorage 5MB 제약
- **현재 상태**: 프로젝트 10개 + 이미지 dataURL이 초과 가능
- **해결책**: Phase 2에서 IndexedDB로 이관 (Blob 지원)
- **임시 대응**: 초과 시 경고 + 오래된 항목 자동 아카이브

### 2. 단일 탭 동기화
- **문제**: 브라우저 다른 탭에서 localStorage 변경해도 감지 불가
- **해결책**: Phase 2에서 BroadcastChannel API 추가
- **현재**: 사용자가 같은 탭에서 작업한다고 가정

### 3. SSG → Dynamic 전환
- **이슈**: /projects, /templates, /library는 처음 SSG로 생성되지만 localStorage 로드 후 동적 콘텐츠로 변경
- **결과**:
  - SEO 약간 영향 (동적 페이지 = robots 크롤링 제약)
  - 빌드 아티팩트와 런타임 렌더링 불일치
- **이유**: 로컬 저장소는 빌드 타임에 알 수 없음
- **해결책**: Phase 2에서 서버 저장소 추가 시 ISR로 전환

### 4. Generator AI 기능 mock
- **현재**: SAMPLE_DSL_VALUES 고정값, 실제 OpenAI API 호출 없음
- **이유**: OpenAI integration은 Phase 2 (SPEC-PROMPTFOLIO-GEN-001)
- **UI 준비**: "AI 자동 생성" 버튼 클릭 가능, 결과 렌더링 준비 완료

### 5. html lang 동적 갱신
- **문제**: Next.js 16은 layout.tsx의 `<html lang>` 속성을 SSR 후 동적 갱신 미지원
- **현재 처리**: HtmlLangSync 컴포넌트 (useEffect)가 hydration 후 document.documentElement.lang 수정
- **결과**: 다국어 전환 시 깜빡임 가능성 (매우 드물지만)
- **향후**: Next.js 17에서 공식 지원 기대

---

## 16. ESLint + TypeScript 규칙

```javascript
// .eslintrc.json
{
  "extends": ["next/core-web-vitals"],
  "plugins": ["@typescript-eslint"],
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-function-return-types": [
      "warn",
      { "allowExpressions": true }
    ],
    "react/no-unescaped-entities": "warn"
  }
}
```

---

## 17. 보안 고려사항

### 입력 검증
- Zod 스키마로 런타임 검증
- 사용자 입력 (프롬프트 편집) → 이스케이프 없음 (의도적, 원문 무결성 중요)

### 로컬 저장소 보안
- localStorage는 평문 JSON (브라우저 DevTools에서 볼 수 있음)
- 민감 정보 미저장 (API 키는 localStorage에 저장하지만 보안 아님, 임시용만)

### 외부 API
- OpenAI 호출 없음 (Phase 1)
- 결제 정보 수집 없음
- 사용자 추적 없음 (Analytics TBD)

---

**Last Updated**: 2026-04-25  
**Audience**: 개발자, 아키텍트, 의존성 검토자  
**Review Cadence**: 분기별 (Major 버전 업그레이드 시 상시)
