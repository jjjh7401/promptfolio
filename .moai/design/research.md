# Design Research — Awesome GPT-Image-2 벤치마크 분석

> Source: https://github.com/YouMind-OpenLab/awesome-gpt-image-2
> Analyzed: 2026-04-24 · Stars 1,041 · Forks 107 · TypeScript · CC BY 4.0
> Web service: https://youmind.com/gpt-image-2-prompts

---

## 1. 레포지토리 구조

### 1.1 디렉토리 트리 (2-level)

```
awesome-gpt-image-2/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug-report.yml
│   │   └── submit-prompt.yml
│   ├── workflows/
│   │   ├── auto-close-stale-issues.yml
│   │   ├── sync-approved-to-cms.yml
│   │   ├── sync-labels.yml
│   │   └── update-readme.yml
│   └── labels.yml
├── docs/
│   ├── CONTRIBUTING.md
│   ├── FAQ.md
│   └── LOCAL_DEVELOPMENT.md
├── scripts/
│   ├── generate-readme.ts
│   ├── sync-approved-to-cms.ts
│   └── utils/
│       ├── cms-client.ts
│       ├── i18n.ts
│       ├── image-uploader.ts
│       └── markdown-generator.ts
├── public/images/
├── README.md + README_*.md (16개, 자동 생성)
├── package.json / pnpm-lock.yaml / tsconfig.json
└── .env.example
```

### 1.2 핵심 관찰

- **프롬프트는 Git에 저장되지 않음** — Payload CMS(`CMS_HOST`)가 원천 저장소
- README 파일들은 `generate-readme.ts`가 CMS → Markdown으로 12시간마다 재생성
- 저장소는 "콘텐츠 파이프라인 + 정적 문서"만 담당. 실제 웹앱 UI는 youmind.com 별도 앱
- 이미지: 갤러리 커버는 `/public/images/`, 프롬프트 결과물은 `cms-assets.youmind.com/media/...`

---

## 2. 프롬프트 데이터 스키마

### 2.1 CMS Prompt 모델 (`scripts/utils/cms-client.ts:87-133`)

```typescript
interface Prompt {
  id: number;
  model?: string;                 // "gpt-image-2"
  title: string;                  // max 80
  description: string;
  content: string;                // 본문(JSON 또는 텍스트)
  translatedContent?: string;     // locale별 번역
  sourceLink?: string;            // 원본 X/블로그
  sourcePublishedAt: string;
  sourceMedia: string[];          // 원본 이미지 URL
  video?: { url, thumbnail? };
  media?: Media[];                // CMS 미디어 관계
  author: { name, link? };
  language: string;               // ISO/BCP47
  featured?: boolean;
  sort?: number;
  needReferenceImages?: boolean;
  sourceMeta?: Record<string, any>; // { github_issue: 123 }
  imageCategories?: {
    useCases?: PromptCategory[];
    styles?: PromptCategory[];
    subjects?: PromptCategory[];
  };
}
```

### 2.2 Raycast 변수 문법 (핵심 패턴)

문법: `{argument name="변수명" default="기본값"}`

```json
{
  "type": "illustrated map infographic",
  "style": "{argument name=\"art style\" default=\"watercolor and ink\"}",
  "title_section": {
    "text": "{argument name=\"city name\" default=\"成都\"}"
  }
}
```

- 검출: `content`에 `{argument` 문자열 존재 시 자동으로 Raycast Friendly 뱃지 부여
- 런타임 처리는 외부(클라이언트/Raycast)에서 치환

### 2.3 뱃지 생성 (`markdown-generator.ts:339-351`)

| 뱃지 | 소스 필드 | 로직 |
|---|---|---|
| Language-XX | `prompt.language` | 항상 표시 |
| Featured | `prompt.featured` | boolean true 시 |
| Raycast Friendly | content 파싱 | `{argument` 포함 시 |

---

## 3. 카테고리 분류 체계 (3축 × 41 태그)

### 3.1 Use Cases (10)
Profile/Avatar · Social Media Post · Infographic/Edu Visual · YouTube Thumbnail · Comic/Storyboard · Product Marketing · E-commerce Main Image · Game Asset · Poster/Flyer · App/Web Design

### 3.2 Style (16)
Photography · Cinematic/Film Still · Anime/Manga · Illustration · Sketch/Line Art · Comic/Graphic Novel · 3D Render · Chibi/Q-Style · Isometric · Pixel Art · Oil Painting · Watercolor · Ink/Chinese Style · Retro/Vintage · Cyberpunk/Sci-Fi · Minimalism

### 3.3 Subjects (15)
Portrait/Selfie · Influencer/Model · Character · Group/Couple · Product · Food/Drink · Fashion Item · Animal/Creature · Vehicle · Architecture/Interior · Landscape/Nature · Cityscape/Street · Diagram/Chart · Text/Typography · Abstract/Background

### 3.4 관계 모델
- 프롬프트 하나는 각 축에서 **1~3개 태그 보유 가능** (다대다)
- URL 쿼리로 필터: `?categories=profile-avatar,photography`
- CMS: `PromptCategory` 관계 테이블

---

## 4. 기능 매트릭스

| 기능 | GitHub README | youmind.com Gallery |
|------|---|---|
| 레이아웃 | 선형 마크다운 | Masonry 그리드 |
| 검색 | Ctrl+F | 풀텍스트 + 다중 필터 |
| 카테고리 | 링크 기반 정적 | URL 쿼리 동적 |
| AI 원클릭 생성 | — | OpenAI API 연동 |
| 모바일 | 기본 | 완전 반응형 |
| 이미지 최적화 | 700px 고정 | sizes 다단 (thumbnail~og) |
| 프롬프트 복사 | 수동 선택 | 원클릭 |
| 언어 전환 | 파일 이동 | 드롭다운/URL prefix |

### 4.1 예상 API (갤러리 측)
```
GET /api/prompts?locale=en&search=...&categories=...&limit=20&offset=0
POST /api/generate { promptId, arguments }
GET /api/generate/{jobId} → { status, imageUrl }
```

---

## 5. 다국어 (i18n) 전략

### 5.1 지원 16개 언어

| 코드 | 언어 | 파일 |
|---|---|---|
| en | English | README.md |
| zh | 简体中文 | README_zh.md |
| zh-TW | 繁體中文 | README_zh-TW.md |
| ja-JP | 日本語 | README_ja-JP.md |
| ko-KR | 한국어 | README_ko-KR.md |
| th-TH, vi-VN, hi-IN, es-ES, es-419, de-DE, fr-FR, it-IT, pt-BR, pt-PT, tr-TR | ... | ... |

### 5.2 이중 번역 전략
- **구조 번역**: `scripts/utils/i18n.ts` 키-값 (헤더·TOC·섹션 제목)
- **콘텐츠 번역**: CMS `Prompt.translatedContent` 필드 (본문)
- 렌더 우선순위: `translatedContent || content`
- `prompt.language`는 **프롬프트가 최초 작성된 언어**를 표시

---

## 6. 기여 워크플로우 (Issue-only, PR 금지)

### 6.1 정책
`docs/CONTRIBUTING.md`: "We only accept contributions via GitHub Issues to ensure quality control and consistent formatting."

### 6.2 Issue 템플릿 필드 (`.github/ISSUE_TEMPLATE/submit-prompt.yml`)
title / prompt / description / need_reference_images / image_urls(복수) / author_name / author_link / source_link / language(드롭다운 16개) / CC BY 4.0 동의 체크

### 6.3 자동화 파이프라인

**sync-approved-to-cms.yml** — `issues.labeled` 트리거
- 조건: `approved` + `prompt-submission` 라벨 동시 보유
- Issue 파싱 → 언어 매핑 → 이미지 업로드(CMS) → Prompt 생성 → Issue 자동 댓글/닫기

**update-readme.yml** — cron `0 0,12 * * *` + push 트리거
- CMS 호출 → 16개 README 재생성 → commit `docs: auto-update README [skip ci]`
- Push 충돌 시 rebase 최대 5회 재시도

---

## 7. Adopt 패턴 / Avoid 패턴

### ✅ Adopt (우리 앱이 채택해야 할 패턴)

1. **3축 카테고리** (Use Case × Style × Subject) — 이미 41개 태그로 검증된 IA
2. **JSON-structured prompt content** — 변수화·재사용·UI 자동 생성의 기반
3. **Raycast `{argument}` 문법** — 업계 표준 호환 + 변수 입력 UI 자동 도출
4. **헤드리스 CMS 백엔드** — 이미지 호스팅·다국어·관계형 필드 한 번에 해결
5. **Issue-driven contribution** — PR보다 진입 장벽 낮고 품질 게이트 명확
6. **자동 static regeneration** — SEO/오프라인 접근성 위한 README 주기 생성
7. **언어 필드의 이중 의미** — 프롬프트 원문 언어(뱃지) vs UI 언어(라우팅) 분리

### ❌ Avoid

1. README에 프롬프트 본문 직접 저장 (스케일링 불가)
2. Ctrl+F 의존형 검색
3. 단일 평면 JSON 스키마 (정규화 필수)
4. 수동 배포
5. 정적 HTML만 생성 (동적 생성/분석 불가)

---

## 8. 벤치마크 차이화 여백

youmind.com이 **제공하지 않는 것** — 우리 앱의 차별화 기회:

| # | 기능 | 구현 요지 |
|---|---|---|
| 1 | 개인 프롬프트 컬렉션 | Auth + `UserPrompt` + 공개/비공개 토글 |
| 2 | 팀 협업 공유 | `Team/Member/SharedPrompt` + 댓글 · 실시간 |
| 3 | 버전 히스토리 | `PromptVersion` + diff 뷰 (Git 스타일) |
| 4 | 생성 결과 비교 | `GenerationJob` 다변수 그리드 비교 |
| 5 | 프롬프트 분석 | Embeddings + 벡터 DB + LLM 품질 점수 |
| 6 | 프롬프트 마켓플레이스 | Stripe 통합 + 평점/라이선스 |
| 7 | 로컬 CLI/Desktop | SQLite + Git-style sync |

---

## 9. 우리 앱을 위한 기술 스택 (권장 초안)

| 레이어 | 선택지 | 근거 |
|---|---|---|
| 프론트엔드 | **Next.js 16 App Router** | 하이브리드(정적+동적), 이미지 최적화, i18n |
| 스타일 | **Tailwind + shadcn/ui** | 디자인 시스템 속도 |
| DB | **PostgreSQL + Prisma** | 관계형(카테고리·버전) |
| 검색 | **Meilisearch / Typesense** | 풀텍스트 + facet 필터, 셀프호스트 용이 |
| 벡터 | **pgvector** | 유사 프롬프트 · PG와 동거 |
| CMS (선택) | **Payload CMS 3** | youmind 모델 호환, Next.js에 내장 가능 |
| 인증 | **NextAuth.js / Clerk** | 개인 컬렉션 필수 |
| 이미지 생성 | **OpenAI gpt-image-2 API** | 기능 핵심 |
| CI/CD | **GitHub Actions + Vercel** | Issue-driven 자동화 답습 |

---

## 10. 저장소 메트릭 (2026-04-24)

- Stars 1,041 · Forks 107 · Size 13.9MB
- 생성일 2026-04-16 (8일 전) → 초단기 성장
- 프롬프트 1,526개 · Featured 6개 · 언어 16개 · 카테고리 41개
- 라이선스: 콘텐츠 CC BY 4.0, 코드 LICENSE 파일 존재(확인 필요)

---

## 11. 추측 섹션 (검증 전)

| # | 가설 | 증거 |
|---|---|---|
| 1 | youmind.com = Next.js App Router + next-intl | locale prefix 패턴, buildPromptsUrl 구조 |
| 2 | CMS = Payload CMS 3 | `/api/prompts`, `users API-Key` 헤더, media sizes 구조 |
| 3 | 이미지 생성 UI는 별도 앱 | 본 레포에 OpenAI 호출 코드 없음 |
| 4 | 모든 이미지는 실제 GPT Image 2 출력 | 다국어 텍스트 렌더링 품질 |

---

## 최종 요약

awesome-gpt-image-2는 "콘텐츠 파이프라인"이고, youmind.com 갤러리는 "UI 앱"이다. 두 축을 합친 전체 아키텍처는:

```
사용자 Issue
   ↓ (submit-prompt.yml 템플릿)
GitHub Issue (label: prompt-submission)
   ↓ (운영자가 label: approved 부여)
sync-approved-to-cms.yml → Payload CMS
   ↓                      ↓
generate-readme.ts → README_*.md (SEO/discovery)
Gallery Next.js App → youmind.com (UX/검색/생성)
```

우리 앱은 이 구조를 **한 리포지토리에 통합**하고(`Next.js + Payload 내장`), 차별화 여백 중 **개인 컬렉션·버전 히스토리·생성 결과 비교**부터 착수하는 것이 실용적이다.

---

_Generated: 2026-04-24 · Agent: Explore (background) · Evidence: gh api repos/YouMind-OpenLab/awesome-gpt-image-2/_
